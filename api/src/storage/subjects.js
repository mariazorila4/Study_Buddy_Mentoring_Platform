const { db } = require("../firestore");

async function listSubjects(year) {
  let subjectsRef = db.collection("subjects");

  if (year) {
    subjectsRef = subjectsRef.where("year", "==", year);
  }

  const snapshot = await subjectsRef.get();
  const subjects = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  // About 30 subjects (scope): sorting in JavaScript avoids a composite index.
  subjects.sort(
    (a, b) => a.year - b.year || a.semester - b.semester || a.name.localeCompare(b.name),
  );
  return subjects;
}

async function getSubjectById(id) {
  const doc = await db.collection("subjects").doc(id).get();
  if (!doc.exists) {
    return null;
  }
  return { id: doc.id, ...doc.data() };
}

module.exports = { listSubjects, getSubjectById };
