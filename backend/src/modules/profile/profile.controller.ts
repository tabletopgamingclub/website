import type { AuthedHandler } from "../../lib/auth-route.js";
import { profileService } from "../../container.js";
import { parseUpdateProfileInput } from "./profile.validation.js";

export const getProfile: AuthedHandler = async (req, res) => {
  const profile = await profileService.getProfile(req.user.userId);

  res.status(200).json(profile);
};

export const updateProfile: AuthedHandler = async (req, res) => {
  const input = parseUpdateProfileInput(req.body);
  const profile = await profileService.updateProfile(req.user.userId, input);

  res.status(200).json(profile);
};
