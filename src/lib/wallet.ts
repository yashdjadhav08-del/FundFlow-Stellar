import { requestAccess, getAddress } from "@stellar/freighter-api";

export async function connectWallet() {
  await requestAccess();

  const result = await getAddress();

  return result.address;
}