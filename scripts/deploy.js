async function main() {
  const LogSystem = await ethers.getContractFactory("LogSystem");
  const contract = await LogSystem.deploy();

  await contract.waitForDeployment();

  console.log("Contract deployed at:", contract.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});