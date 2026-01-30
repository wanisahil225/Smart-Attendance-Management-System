import StudentModel from "../Models/studentModel";
async function checkAdhaarExists(aadhaarNumber: string): Promise<boolean> {
  try {
    const response = await StudentModel.findOne({
      where: { aadhaarNumber: aadhaarNumber },
    });
    if (response) return true;
    return false;
  } catch (error) {
    console.log(error);
    return false;
  }
}
export default checkAdhaarExists;
