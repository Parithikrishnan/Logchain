const express = require("express");
const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

const contractAddress = "0x0165878A594ca255338adfa4d48449f69242Eb8F";

const abi = [
  "function addLog(string memory rawLog) public",
  "function getLogs() public view returns (tuple(uint id, bytes32 logHash, uint timestamp, address sender)[])"
];

let contract;
let signer;

async function initBlockchain() {
  signer = await provider.getSigner();
  contract = new ethers.Contract(contractAddress, abi, signer);
  console.log("Blockchain connected");
}

initBlockchain();

app.post("/log", async (req, res) => {
  const logData = req.body.log;

  if (!logData) {
    return res.status(400).send("No log data provided");
  }

  let username = null;
  let ip = null;

  const time = new Date().toISOString();
  const formattedLog = `[${time}] ${logData}\n`;

  const parser = logData.split(" ");

  if (parser.length > 5 && parser[5] === "Accepted") {
    username = parser[8] || null;
    ip = parser[10] || null;
  }

  fs.appendFileSync("endpoint.log", formattedLog);

  try {
    const tx = await contract.addLog(logData);
    await tx.wait();
  } catch (err) {
    console.error(err);
  }

  res.send({
    message: "Log received and stored",
    username: username,
    ip: ip
  });
});

app.get("/get-logs", async (req, res) => {
  try {
    if (!contract) {
      return res.status(500).send("Contract not initialized yet");
    }

    const logs = await contract.getLogs();

    const formattedLogs = logs.map(log => ({
      id: Number(log.id),
      logHash: log.logHash,
      timestamp: Number(log.timestamp),
      sender: log.sender
    }));

    res.json(formattedLogs);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching logs");
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});