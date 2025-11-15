// store/exam.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { questionsData } from '../assets/data/questions.js'
import { getFirestore, doc, updateDoc } from 'firebase/firestore'
import { useAuthStore } from './auth'
import { useLearningStore } from './learning'

export const useExamStore = defineStore('exam', () => {
  // === ESTADO ===
  const currentQuestions = ref([])
  const currentQuestionIndex = ref(0)
  const userAnswers = ref([])
  const examStarted = ref(false)
  const examFinished = ref(false)
  const score = ref(0)
  const timeRemaining = ref(0)
  const timerInterval = ref(null)
  const isTimerRunning = ref(false)
  const timeUp = ref(false)
  const examEndTime = ref(null)
  const showInstructions = ref(false)
  const examConfig = ref({
    totalQuestions: 5,
    examDuration: 300,
    treeId: 1
  })
  const isFreeTrial = ref(false)
  const examHistory = ref([])

  // === FUNCIÓN DE ACTUALIZACIÓN DEL TIMER (FUERA DE startTimer) ===
  const updateTimer = () => {
    if (!examEndTime.value || !isTimerRunning.value) return

    const now = Date.now()
    const remaining = Math.max(0, Math.floor((examEndTime.value - now) / 1000))
    timeRemaining.value = remaining

    if (remaining <= 0) {
      timeUp.value = true
      stopTimer()
      autoSubmitExam()
    }
  }

  // === ACCIONES ===
  const loadUserExams = (historyData) => {
    if (historyData) {
      examHistory.value = historyData.sort((a, b) => new Date(b.date) - new Date(a.date))
    } else {
      examHistory.value = []
    }
  }

  const clearUserExams = () => {
    examHistory.value = []
  }

  const startFreeTrial = (questionCount = 10) => {
    const allQuestions = [...questionsData]
      .sort(() => Math.random() - 0.5)
      .slice(0, questionCount)

    allQuestions.forEach(question => {
      const correctAnswerValue = question.options[question.correctAnswer]
      question.options = [...question.options].sort(() => Math.random() - 0.5)
      question.correctAnswer = question.options.indexOf(correctAnswerValue)
    })

    currentQuestions.value = allQuestions
    currentQuestionIndex.value = 0
    userAnswers.value = new Array(questionCount).fill(null)
    examStarted.value = true
    examFinished.value = false
    score.value = 0
    timeUp.value = false
    showInstructions.value = false
    isFreeTrial.value = true
  }

  const configureExam = (treeId, questionCount = 5, examDuration = 300) => {
    examConfig.value = { totalQuestions: questionCount, examDuration, treeId }
    showInstructions.value = true
    examStarted.value = false
    examFinished.value = false
    isFreeTrial.value = false
  }

  const startExam = () => {
    const { treeId, totalQuestions, examDuration } = examConfig.value
    const treeQuestions = questionsData.filter(q => q.treeId === treeId)

    if (treeQuestions.length === 0) {
      console.error('No hay preguntas para treeId:', treeId)
      return
    }

    const shuffledQuestions = [...treeQuestions]
      .sort(() => Math.random() - 0.5)
      .slice(0, totalQuestions)

    shuffledQuestions.forEach(question => {
      const correctAnswerValue = question.options[question.correctAnswer]
      question.options = [...question.options].sort(() => Math.random() - 0.5)
      question.correctAnswer = question.options.indexOf(correctAnswerValue)
    })

    currentQuestions.value = shuffledQuestions
    currentQuestionIndex.value = 0
    userAnswers.value = new Array(shuffledQuestions.length).fill(null)
    examStarted.value = true
    examFinished.value = false
    score.value = 0
    timeUp.value = false
    showInstructions.value = false
    isFreeTrial.value = false

    startTimer(examDuration)
  }

  const cancelExam = () => {
    showInstructions.value = false
    resetExam()
  }

  const startTimer = (duration) => {
    const now = Date.now()
    examEndTime.value = now + (duration * 1000)
    timeRemaining.value = duration
    isTimerRunning.value = true

    if (timerInterval.value) clearInterval(timerInterval.value)
    updateTimer() // Actualiza inmediatamente
    timerInterval.value = setInterval(updateTimer, 1000)
  }

  const resumeTimer = () => {
    if (examStarted.value && !examFinished.value && examEndTime.value && !isTimerRunning.value) {
      isTimerRunning.value = true
      updateTimer()
      timerInterval.value = setInterval(updateTimer, 1000)
    }
  }

  const stopTimer = () => {
    if (timerInterval.value) {
      clearInterval(timerInterval.value)
      timerInterval.value = null
    }
    isTimerRunning.value = false
  }

  const saveExamResult = async (examResultData = null) => {
    if (isFreeTrial.value) return

    const authStore = useAuthStore()
    const uid = authStore.user?.uid
    if (!uid) {
      console.error("Usuario no logueado.")
      return
    }

    let examData = examResultData
    if (!examData) {
      const treeName = getTreeName(examConfig.value.treeId)
      examData = {
        id: Date.now(),
        treeId: examConfig.value.treeId,
        treeName,
        score: score.value,
        totalQuestions: currentQuestions.value.length,
        percentage: Math.round((score.value / currentQuestions.value.length) * 100),
        date: new Date().toISOString(),
        timeUp: timeUp.value,
        userAnswers: [...userAnswers.value],
        questions: currentQuestions.value.map(q => ({
          id: q.id,
          question: q.question,
          correctAnswer: q.correctAnswer,
          userAnswer: userAnswers.value[currentQuestions.value.indexOf(q)]
        }))
      }
    }

    examHistory.value.unshift(examData)

    try {
      const db = getFirestore()
      const userDocRef = doc(db, 'users', uid)
      await updateDoc(userDocRef, { examHistory: examHistory.value })
      console.log("Examen guardado en Firebase.")
    } catch (error) {
      console.error("Error al guardar:", error)
    }
  }

  const getTreeName = (treeId) => {
    const learningStore = useLearningStore()
    if (!treeId) return "Examen General"
    const tree = learningStore.trees.find(t => t.id === treeId)
    return tree ? tree.title : `Área ${treeId}`
  }

  const autoSubmitExam = () => {
    examFinished.value = true
    score.value = userAnswers.value.reduce((total, answer, index) => {
      return total + (answer === currentQuestions.value[index]?.correctAnswer ? 1 : 0)
    }, 0)
    saveExamResult()
  }

  const answerQuestion = (answerIndex) => {
    userAnswers.value[currentQuestionIndex.value] = answerIndex
  }

  const nextQuestion = () => {
    if (currentQuestionIndex.value < currentQuestions.value.length - 1) {
      currentQuestionIndex.value++
    } else {
      stopTimer()
      finishExam()
    }
  }

  const finishExam = () => {
    stopTimer()
    examFinished.value = true
    score.value = userAnswers.value.reduce((total, answer, index) => {
      return total + (answer === currentQuestions.value[index]?.correctAnswer ? 1 : 0)
    }, 0)
    saveExamResult()
  }

  const resetExam = () => {
    stopTimer()
    currentQuestions.value = []
    currentQuestionIndex.value = 0
    userAnswers.value = []
    examStarted.value = false
    examFinished.value = false
    score.value = 0
    timeRemaining.value = 0
    timeUp.value = false
    isTimerRunning.value = false
    showInstructions.value = false
    examEndTime.value = null
    isFreeTrial.value = false
  }

  // === COMPUTED ===
  const currentQuestion = computed(() => currentQuestions.value[currentQuestionIndex.value])

  const progress = computed(() => {
    return currentQuestions.value.length > 0
      ? ((currentQuestionIndex.value + 1) / currentQuestions.value.length) * 100
      : 0
  })

  const formattedTime = computed(() => {
    const m = Math.floor(timeRemaining.value / 60)
    const s = timeRemaining.value % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  })

  const formattedExamDuration = computed(() => {
    const m = Math.floor(examConfig.value.examDuration / 60)
    const s = examConfig.value.examDuration % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  })

  const isTimeWarning = computed(() => timeRemaining.value <= 60 && timeRemaining.value > 10)
  const isTimeCritical = computed(() => timeRemaining.value <= 10)

  const getIsFreeTrial = computed(() => isFreeTrial.value)

  const examStats = computed(() => {
    if (examHistory.value.length === 0) {
      return { totalExams: 0, averageScore: 0, bestScore: 0, strengths: [], weaknesses: [] }
    }

    const treeStats = {}
    examHistory.value.forEach(exam => {
      const treeId = exam.treeId || 'general'
      if (!treeStats[treeId]) {
        treeStats[treeId] = { treeId: exam.treeId, treeName: getTreeName(exam.treeId), scores: [], totalExams: 0 }
      }
      treeStats[treeId].scores.push(exam.percentage)
      treeStats[treeId].totalExams++
    })

    const strengths = []
    const weaknesses = []
    Object.values(treeStats).forEach(stat => {
      const total = stat.scores.reduce((sum, score) => sum + score, 0)
      stat.averageScore = Math.round(total / stat.scores.length)
      if (stat.treeId !== 'general') {
        if (stat.averageScore >= 75) strengths.push(stat)
        else weaknesses.push(stat)
      }
    })

    const allScores = examHistory.value.map(exam => exam.percentage)
    const averageScore = Math.round(allScores.reduce((sum, score) => sum + score, 0) / allScores.length)
    const bestScore = Math.max(...allScores)

    return { totalExams: examHistory.value.length, averageScore, bestScore, strengths, weaknesses }
  })

  // === QUESTION PERFORMANCE (MEJORES Y PEORES) ===
  const questionPerformance = computed(() => {
    const stats = {}

    examHistory.value.forEach(exam => {
      if (!exam.questions) return
      exam.questions.forEach(q => {
        const id = q.id
        if (!id) return

        if (!stats[id]) {
          stats[id] = { id, text: q.question, attempts: 0, correct: 0, incorrect: 0 }
        }

        stats[id].attempts++
        if (q.userAnswer === q.correctAnswer) {
          stats[id].correct++
        } else {
          stats[id].incorrect++
        }
      })
    })

    const allQuestions = Object.values(stats).map(q => ({
      ...q,
      accuracy: q.attempts > 0 ? Math.round((q.correct / q.attempts) * 100) : 0
    }))

    const sorted = [...allQuestions].sort((a, b) => b.accuracy - a.accuracy)

    return {
      all: sorted,
      best: sorted.filter(q => q.accuracy === 100).slice(0, 3),
      worst: [...allQuestions]
        .filter(q => q.attempts >= 1)
        .sort((a, b) => a.accuracy - b.accuracy)
        .slice(0, 3)
    }
  })

  // === RETURN ===
  return {
    // Estado
    currentQuestions,
    currentQuestionIndex,
    userAnswers,
    examStarted,
    examFinished,
    score,
    timeRemaining,
    isTimerRunning,
    timeUp,
    showInstructions,
    examConfig,
    isFreeTrial,

    // Getters
    currentQuestion,
    progress,
    formattedTime,
    formattedExamDuration,
    isTimeWarning,
    isTimeCritical,
    getIsFreeTrial,
    examHistory: computed(() => examHistory.value),
    examStats,
    questionPerformance,

    // Acciones
    startFreeTrial,
    configureExam,
    startExam,
    cancelExam,
    resumeTimer,
    answerQuestion,
    nextQuestion,
    finishExam,
    resetExam,
    stopTimer,
    loadUserExams,
    clearUserExams,
    saveExamResult
  }
})