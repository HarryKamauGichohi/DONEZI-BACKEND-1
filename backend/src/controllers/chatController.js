import { createMessage, listMessagesBetween } from "../services/chatService.js";

/** POST /chat */
export async function postMessageHandler(req, res) {
  try {
    let senderType, senderId;

    // Determine sender type and ID from auth context
    if (req.user.type && req.user.id) {
      senderType = req.user.type;
      senderId = req.user.id;
    } else {
      return res.status(401).json({ message: "Unable to determine user type." });
    }

    const { receiverType, receiverId, content } = req.body;

    console.log('Received message request:', { senderType, senderId, receiverType, receiverId, content });

    if (!receiverType || !content) {
      console.log('Missing fields. receiverType:', receiverType, 'content:', content);
      return res.status(400).json({ message: "Missing required fields for message." });
    }

    // If no specific receiver ID provided, default to admin ID 1 for system messages
    let finalReceiverId = receiverId;
    if (receiverType === 'ADMIN' && (!receiverId || receiverId === null)) {
      finalReceiverId = 1; // Default system admin
    }

    if (!finalReceiverId) {
      return res.status(400).json({ message: "Invalid receiver ID." });
    }

    const msg = await createMessage({ 
      senderType, 
      senderId: Number(senderId), 
      receiverType, 
      receiverId: Number(finalReceiverId), 
      content 
    });

    console.log('Message created successfully:', msg);
    return res.status(201).json({ message: "Message created.", messageObj: msg });
  } catch (error) {
    console.error("Error in postMessageHandler:", error);
    console.error("Error details:", error.message, error.code);
    return res.status(500).json({ message: "Failed to create message.", error: error.message });
  }
}

/** GET /chat */
export async function getConversationHandler(req, res) {
  try {
    let userAType, userAId;

    // Determine current user type and ID from auth context
    if (req.user.type && req.user.id) {
      userAType = req.user.type;
      userAId = req.user.id;
    } else {
      return res.status(401).json({ message: "Unable to determine user type." });
    }

    const { userBType, userBId, limit } = req.query;

    console.log('Conversation request:', { userAType, userAId, userBType, userBId, limit });

    if (!userBType) {
      return res.status(400).json({ message: "Missing conversation participant type." });
    }

    // If no specific user B ID provided, pass null to fetch from any user of that type
    const bId = userBId ? Number(userBId) : null;
    
    // Don't pass NaN values to the service
    if (bId !== null && isNaN(bId)) {
      return res.status(400).json({ message: "Invalid user ID format." });
    }

    const msgs = await listMessagesBetween({
      aType: userAType,
      aId: Number(userAId),
      bType: String(userBType).toUpperCase(),
      bId: bId,
      limit: limit ? Number(limit) : 100,
    });

    return res.status(200).json({ message: "Conversation fetched.", messages: msgs });
  } catch (error) {
    console.error("Error in getConversationHandler:", error);
    return res.status(500).json({ message: "Failed to fetch conversation." });
  }
}

