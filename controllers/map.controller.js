const mapService = require("../services/maps.service");
const { validationResult } = require("express-validator");

//========== get cordinates user Testing Purpose only===

module.exports.getCoordinates = async (req, res) => {
  const { address } = req.query;

  if (!address) {
    return res
      .status(400)
      .json({ status: false, message: "Kindly Provide your address" });
  }

  if (address.length < 3) {
    return res
      .status(400)
      .json({ status: false, message: "Address will be more than 3 charcter" });
  }

  try {
    const coordinates = await mapService.getAddressCoordinate(address);

    console.log(coordinates);
    if (coordinates.status === false) {
      return res
        .status(400)
        .json({ status: false, message: coordinates.message });
    }

    res.status(200).json(coordinates);
  } catch (error) {
    res.status(404).json({ message: "Coordinates not found" });
  }
};

//==================== get Distance and Time ==========

module.exports.getDistanceTime = async (req, res) => {
  try {
    const { origin, destination } = req.query;

    if (!origin || !destination) {
      return res
        .status(400)
        .json({ status: false, message: "Pickup and drop location required " });
    }

    const distanceTime = await mapService.getDistanceTime(origin, destination);
    if (distanceTime.status === false) {
      return res
        .status(400)
        .json({ status: false, message: distanceTime.message });
    }

    res.status(200).json(distanceTime);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};
//=============== get auto suggesstion address =======

module.exports.getAutoCompleteSuggestions = async (req, res) => {
  try {
    const { input } = req.query;
    if (!input) {
      return res.status(400).json({ status: false, message: "provide input" });
    }
    if (input.length < 3) {
      return res.status(400).json({
        status: false,
        message: "input should be more than 3 character",
      });
    }

    const suggestions = await mapService.getAutoCompleteSuggestions(input);

    if (suggestions.status === false) {
      return res.status(400).json(suggestions);
    }

    res.status(200).json(suggestions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};
