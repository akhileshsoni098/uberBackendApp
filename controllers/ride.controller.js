const rideService = require("../services/ride.service");
const mapService = require("../services/maps.service");
const { sendMessageToSocketId } = require("../socket");
const rideModel = require("../models/ride.model");

//====================  Create Ride User  =================

module.exports.createRide = async (req, res) => {
  const { userId, pickup, destination, vehicleType } = req.body;

  if (!pickup || !destination || !vehicleType) {
    return res
      .status(400)
      .json({ status: false, message: "All fields are required" });
  }

  if (pickup.length < 3) {
    return res.status(400).json({
      status: false,
      message: "Pickup address must be at least 3 characters long",
    });
  }

  if (destination.length < 3) {
    return res.status(400).json({
      status: false,
      message: "Destination address must be at least 3 characters long",
    });
  }

  const validVehicleTypes = ["auto", "car", "moto"];

  if (!validVehicleTypes.includes(vehicleType)) {
    return res
      .status(400)
      .json({ status: false, message: "Invalid vehicle type" });
  }

  try {
    const ride = await rideService.createRide({
      user: req.user._id,
      pickup,
      destination,
      vehicleType,
    });
    res.status(201).json(ride);

    const pickupCoordinates = await mapService.getAddressCoordinate(pickup);

    const captainsInRadius = await mapService.getCaptainsInTheRadius(
      pickupCoordinates.ltd,
      pickupCoordinates.lng,
      2,
    );

    ride.otp = "";

    const rideWithUser = await rideModel
      .findOne({ _id: ride._id })
      .populate("user");

    captainsInRadius.map((captain) => {
      sendMessageToSocketId(captain.socketId, {
        event: "new-ride",
        data: rideWithUser,
      });
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ status: false, message: err.message });
  }
};

//===================   Get Fare User  ====================

module.exports.getFare = async (req, res) => {
  const { pickup, destination } = req.query;

  if (!pickup || !destination) {
    return res
      .status(400)
      .json({ status: false, message: "Pickup and destination are required" });
  }

  if (pickup.length < 3) {
    return res.status(400).json({
      status: false,
      message: "Pickup address must be at least 3 characters long",
    });
  }

  if (destination.length < 3) {
    return res.status(400).json({
      status: false,
      message: "Destination address must be at least 3 characters long",
    });
  }

  try {
    const fare = await rideService.getFare(pickup, destination);
    return res.status(200).json(fare);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

//================= Confirm Ride Captain ==================

module.exports.confirmRide = async (req, res) => {
  try {
    const { rideId } = req.body;

    if (!rideId) {
      return res
        .status(400)
        .json({ status: false, message: "Ride id is required" });
    }

    const ride = await rideService.confirmRide({
      rideId,
      captain: req.captain,
    });

    sendMessageToSocketId(ride.user.socketId, {
      event: "ride-confirmed",
      data: ride,
    });

    return res.status(200).json(ride);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: err.message });
  }
};

//=================== Start Ride Captain ==================

module.exports.startRide = async (req, res) => {
  const { rideId, otp } = req.query;
  if (!rideId || !otp) {
    return res
      .status(400)
      .json({ status: false, message: "Ride id and OTP are required" });
  }

  if (otp.length !== 6) {
    return res
      .status(400)
      .json({ status: false, message: "OTP must be 6 characters long" });
  }

  try {
    const ride = await rideService.startRide({
      rideId,
      otp,
      captain: req.captain,
    });

    console.log(ride);

    sendMessageToSocketId(ride.user.socketId, {
      event: "ride-started",
      data: ride,
    });

    return res.status(200).json(ride);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

//=================== End Ride Captain =================

module.exports.endRide = async (req, res) => {
  const { rideId } = req.body;
  if (!rideId) {
    return res
      .status(400)
      .json({ status: false, message: "Ride id is required" });
  }
  try {
    const ride = await rideService.endRide({ rideId, captain: req.captain });

    sendMessageToSocketId(ride.user.socketId, {
      event: "ride-ended",
      data: ride,
    });
    return res.status(200).json(ride);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
