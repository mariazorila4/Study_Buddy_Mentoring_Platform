const { initializeApp }=require('firebase-admin/app');
const {getFirestore}=require('firebase-admin/firestore');

const app=initializeApp({
    projectId:process.env.FIREBASE_PROJECT_ID
})

const db=getFirestore(app);

module.exports={db};