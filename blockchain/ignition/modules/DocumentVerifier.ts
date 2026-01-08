import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const DocumentVerifierModule = buildModule("DocumentVerifierModule", (m) => {
  const docVerifier = m.contract("DocumentVerifier");
  return { docVerifier };
});

export default DocumentVerifierModule;