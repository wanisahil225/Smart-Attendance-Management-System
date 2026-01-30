export function getNextAadhaarDigits(
  aadhaarNumber,
  callsCount
) {
  if (callsCount === 0) {
    return aadhaarNumber.toString().slice(0, 6);
  } else if (callsCount === 1) {
    return aadhaarNumber.toString().slice(-6);
  } else if (callsCount == 2) {
    return aadhaarNumber.toString().slice(4, 10);
  } else {
    const randomDigits = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 10)
    ).join("");
    return randomDigits;
  }
}
console.log(getNextAadhaarDigits('413579239391',0))
console.log(getNextAadhaarDigits('413579239391',1))
console.log(getNextAadhaarDigits("413579239391", 2));
