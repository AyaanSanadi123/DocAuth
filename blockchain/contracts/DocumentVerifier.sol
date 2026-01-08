// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract DocumentVerifier {
    // 1. Storage: Maps a Hash (bytes32) to a Timestamp (uint256)
    mapping(bytes32 => uint256) public documents;

    // 2. Event: Notifies the frontend when a document is added
    event DocumentAdded(bytes32 indexed hash, address indexed issuer);

    // 3. Main Function
    function verifyDocument(bytes32 _hash) external {
        // Check if it already exists
        require(documents[_hash] == 0, "Document already verified");
        
        // Save timestamp
        documents[_hash] = block.timestamp;
        
        // Emit event
        emit DocumentAdded(_hash, msg.sender);
    }
}