import type { NextApiRequest, NextApiResponse } from "next";
import { sso } from "../../../sso";

export const config = { api: { bodyParser: false } };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const action = req.query.action;
  return sso.auth(req, res, typeof action === "string" ? action : "");
}
