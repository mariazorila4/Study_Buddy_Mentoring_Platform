const storage = require("../storage/subjects");
const VALID_YEARS = [1, 2, 3];

// Express 5 passes a rejected promise to handleErrors, so no try/catch is needed.
const listSubjects = async (req, res) => {
  let year;

  if(req.query.year!==undefined){
    year=Number(req.query.year);
    if(!VALID_YEARS.includes(year)){
      return res.status(400).json({error:"Year must be 1, 2 or 3"});
    }
  }

  const subjects = await storage.listSubjects(year);
  res.json(subjects);
};

const getSubjectById = async (req, res) => {
  const {id}= req.params;
  const subject = await storage.getSubjectById(id);
  
  if(subject===null){
    return res.status(404).json({error:"Subject not found"});
  }else{
    return res.status(200).json(subject);
  }
};
module.exports = { listSubjects, getSubjectById };
