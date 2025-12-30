import prisma from "../utils/prisma.js";

export async function createMessage({ senderType, senderId, receiverType, receiverId, content }) {
  console.log('chatService.createMessage called with:', { senderType, senderId, receiverType, receiverId, content });
  try {
    const msg = await prisma.message.create({
      data: { senderType, senderId, receiverType, receiverId, content },
    });
    console.log('Message created successfully:', msg);
    // Ensure createdAt is serialized as ISO string for JSON response
    return {
      ...msg,
      createdAt: msg.createdAt.toISOString()
    };
  } catch (error) {
    console.error('Error creating message:', error);
    throw error;
  }
}

export async function listMessagesBetween({ aType, aId, bType, bId, limit = 50 }) {
  // Fetch messages where (sender A and receiver B) OR (sender B and receiver A)
  // If bId is null/undefined, fetch all messages between aType:aId and ANY user of bType
  console.log('chatService.listMessagesBetween called with:', { aType, aId, bType, bId, limit });
  try {
    let whereClause;
    
    if (bId === null || bId === undefined) {
      // Fetch messages between this user and ANY user of type bType
      whereClause = {
        OR: [
          { senderType: aType, senderId: aId, receiverType: bType },
          { senderType: bType, receiverType: aType, receiverId: aId },
        ],
      };
    } else if (aType === 'ADMIN') {
      // Admin querying for specific client/tasker: see ALL messages with them, from any admin
      whereClause = {
        OR: [
          { senderType: aType, receiverType: bType, receiverId: bId },  // Any admin to this client
          { senderType: bType, senderId: bId, receiverType: aType },    // This client to any admin
        ],
      };
    } else {
      // Original behavior: fetch messages between specific users
      whereClause = {
        OR: [
          { senderType: aType, senderId: aId, receiverType: bType, receiverId: bId },
          { senderType: bType, senderId: bId, receiverType: aType, receiverId: aId },
        ],
      };
    }
    
    const msgs = await prisma.message.findMany({
      where: whereClause,
      orderBy: { createdAt: "asc" },
      take: limit,
    });
    console.log('Messages fetched:', msgs.length);
    console.log('Message details:', msgs.map(m => ({ id: m.id, senderType: m.senderType, senderId: m.senderId, receiverType: m.receiverType, receiverId: m.receiverId, content: m.content })));
    // Ensure createdAt is serialized as ISO string for JSON response
    return msgs.map(msg => ({
      ...msg,
      createdAt: msg.createdAt.toISOString()
    }));
  } catch (error) {
    console.error('Error fetching messages:', error);
    throw error;
  }
}