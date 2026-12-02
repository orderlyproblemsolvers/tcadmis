// server/api/teacher/class-roster.get.ts
export default defineEventHandler(async (event) => {
  const { class_name } = getQuery(event)
  const session = await requireUserSession(event)
  const conn = useDb()

  try {
    // 1. SECURITY CHECK
    const verifyQuery = `SELECT name FROM classes WHERE name = ? AND teacher_id = ?`
    const verifyResult = await conn.execute(verifyQuery, [class_name, session.user.id])
    const verifyRows = Array.isArray(verifyResult) ? verifyResult : verifyResult.rows || []

    if (verifyRows.length === 0) {
      throw createError({
        statusCode: 403,
        message: 'Unauthorized: You are not assigned to this class.'
      })
    }

    // 2. FETCH STUDENTS (including photo_url)
    const studentsQuery = `
      SELECT id, first_name, last_name, admission_number, gender, photo_url
      FROM students
      WHERE class_level = ?
      ORDER BY last_name ASC
    `
    const result = await conn.execute(studentsQuery, [class_name])
    const students = Array.isArray(result) ? result : result.rows || []

    return {
      class_name,
      students
    }
  } catch (error) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to load class roster.'
    })
  }
})