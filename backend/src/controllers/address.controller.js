import { AddressService } from "../services/address.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const AddressController = {
  list: asyncHandler(async (req, res) => {
    const addresses = await AddressService.listForUser(req.user.id);
    res.json({ addresses });
  }),

  create: asyncHandler(async (req, res) => {
    const address = await AddressService.createForUser(req.user.id, req.body);
    res.status(201).json({ address });
  }),

  setPrimary: asyncHandler(async (req, res) => {
    const address = await AddressService.setPrimary(req.user.id, req.params.id);
    res.json({ address });
  }),

  remove: asyncHandler(async (req, res) => {
    await AddressService.removeForUser(req.user.id, req.params.id);
    res.status(204).send();
  }),
};
