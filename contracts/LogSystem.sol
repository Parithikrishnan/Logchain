// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract LogSystem {

    struct Log {
        uint id;
        bytes32 logHash;
        uint timestamp;
        address sender;
    }

    mapping(uint => Log) private logs;
    // mapping(address => bool) private hasSubmitted;

    uint public logCount;

    event LogAdded(uint id, bytes32 logHash, address sender);
    event LogVerified(uint id, bool isValid);

    function addLog(string memory rawLog) public {

        require(bytes(rawLog).length > 0, "Empty log not allowed");
        // require(!hasSubmitted[msg.sender], "User already submitted log");

        bytes32 hash = keccak256(abi.encodePacked(rawLog));

        logs[logCount] = Log({
            id: logCount,
            logHash: hash,
            timestamp: block.timestamp,
            sender: msg.sender
        });

        // hasSubmitted[msg.sender] = true;

        emit LogAdded(logCount, hash, msg.sender);

        logCount++;
    }

    function verifyLog(uint _id, string memory rawLog) public returns (bool) {

        require(_id < logCount, "Invalid log ID");

        bytes32 computedHash = keccak256(abi.encodePacked(rawLog));

        bool isValid = (logs[_id].logHash == computedHash);

        emit LogVerified(_id, isValid);

        return isValid;
    }

    function getLog(uint _id) public view returns (Log memory) {
        require(_id < logCount, "Invalid ID");
        return logs[_id];
    }

    function totalLogs() public view returns (uint) {
        return logCount;
    }

    function getLogs() public view returns (Log[] memory) {
    Log[] memory allLogs = new Log[](logCount);

    for (uint i = 0; i < logCount; i++) {
        allLogs[i] = logs[i];
    }

    return allLogs;
}
}