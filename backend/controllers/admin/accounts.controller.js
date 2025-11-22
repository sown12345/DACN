import * as S from "../../services/admin/accounts.service.js";

export const getList = async (req, res) => {
    try { res.json(await S.list(req.query)); }
    catch (e) { res.status(400).json({ message: e.message }); }
};

export const getDetail = async (req, res) => {
    try { res.json(await S.detail(req.params.id)); }
    catch (e) { res.status(404).json({ message: e.message }); }
};

export const createOne = async (req, res) => {
    try { res.status(201).json(await S.create(req.body)); }
    catch (e) { res.status(400).json({ message: e.message }); }
};

export const updateOne = async (req, res) => {
    try { res.json(await S.update(req.params.id, req.body)); }
    catch (e) { res.status(400).json({ message: e.message }); }
};

export const removeOne = async (req, res) => {
    try { res.json(await S.remove(req.params.id)); }
    catch (e) { res.status(400).json({ message: e.message }); }
};

export const changePwd = async (req, res) => {
    try { res.json(await S.changePassword(req.params.id, req.body)); }
    catch (e) { res.status(400).json({ message: e.message }); }
};