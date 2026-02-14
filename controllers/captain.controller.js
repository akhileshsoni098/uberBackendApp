const captainModel = require("../models/captain.model");
const captainService = require("../services/captain.service");
const blackListTokenModel = require("../models/blackListToken.model");

//===================== Resister Caption ===================

module.exports.registerCaptain = async (req, res) => {
  try {
    const { fullname, email, password, vehicle } = req.body;

    if (!fullname || !email || !password || !vehicle) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (!fullname.firstname || fullname.firstname.length < 3) {
      return res.status(400).json({
        status: false,
        message: "First name must be at least 3 characters long",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        status: false,
        message: "Password must be at least 6 characters long",
      });
    }

    if (
      !vehicle.color ||
      !vehicle.plate ||
      !vehicle.capacity ||
      !vehicle.vehicleType
    ) {
      return res
        .status(400)
        .json({ message: "All vehicle fields are required" });
    }

    if (vehicle.color.length < 3) {
      return res.status(400).json({
        status: false,
        message: "Color must be at least 3 characters long",
      });
    }

    if (vehicle.plate.length < 3) {
      return res.status(400).json({
        status: false,
        message: "Plate must be at least 3 characters long",
      });
    }

    if (vehicle.capacity < 1) {
      return res.status(400).json({
        status: false,
        message: "Capacity must be at least 1",
      });
    }

    const validVehicleTypes = ["car", "motorcycle", "auto"];
    if (!validVehicleTypes.includes(vehicle.vehicleType)) {
      return res.status(400).json({
        status: false,
        message: "Invalid vehicle type",
      });
    }

    const isCaptainAlreadyExist = await captainModel.findOne({ email });

    if (isCaptainAlreadyExist) {
      return res
        .status(400)
        .json({ status: false, message: "Captain already exist" });
    }

    const hashedPassword = await captainModel.hashPassword(password);

    const captain = await captainService.createCaptain({
      firstname: fullname.firstname,
      lastname: fullname.lastname,
      email,
      password: hashedPassword,
      color: vehicle.color,
      plate: vehicle.plate,
      capacity: vehicle.capacity,
      vehicleType: vehicle.vehicleType,
    });

    const token = captain.generateAuthToken();

    res.status(201).json({ token, captain });
  } catch (err) {
    return res.status(500).json({ status: false, message: err.message });
  }
};

//======================= LogIn Captain ===================

module.exports.loginCaptain = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ status: false, message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({
        status: false,
        message: "Password must be at least 6 characters long",
      });
    }

    const captain = await captainModel.findOne({ email }).select("+password");
if(captain.status == "inactive"){
 captain.status = "active"
 await captain.save()
}

    if (!captain) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await captain.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = captain.generateAuthToken();

    res.cookie("token", token);

    res.status(200).json({ token, captain });
  } catch (err) {
    return res.status(500).json({ status: false, message: err.message });
  }
};

//======================= Get Profile Captain =============

module.exports.getCaptainProfile = async (req, res) => {
  res.status(200).json({ captain: req.captain });
};

//======================= Log Out Captain ================

module.exports.logoutCaptain = async (req, res) => {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

    await blackListTokenModel.create({ token });

    res.clearCookie("token");

    res.status(200).json({ message: "Logout successfully" });
  } catch (err) {
    return res.status(500).json({ status: false, message: err.message });
  }
};
