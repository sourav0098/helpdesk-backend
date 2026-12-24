
const convertToMs = (duration) => {
  // Extract the number (e.g. 7 from "7d")
  const value = parseInt(duration);

  // Extract the last character to identify the unit (e.g. "d")
  const unit = duration.slice(-1);

  // Millisecond conversion values for each unit
  const multipliers = {
    s: 1000,              // 1 second
    m: 60 * 1000,         // 1 minute
    h: 60 * 60 * 1000,    // 1 hour
    d: 24 * 60 * 60 * 1000, // 1 day
    w: 7 * 24 * 60 * 60 * 1000, // 1 week
  };

  // Convert the given duration into milliseconds
  return value * multipliers[unit];
};

export default convertToMs;