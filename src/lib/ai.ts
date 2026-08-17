import { HOSTEL_INFO } from './kb';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

// Check if Groq environment variable is present
const groqApiKey = process.env.GROQ_API_KEY;


export async function askAI(messages: Message[], userName: string = 'Student'): Promise<string> {
  const SYSTEM_PROMPT = `You are the HostelOS AI Assistant for Nova Residency (Northbridge University).
Your personality is: Professional, Concise, Helpful, and Action-oriented.

The student you are talking to is: ${userName}

You have access to the following Hostel Information:
- Hostel Name: ${HOSTEL_INFO.name}
- Campus: ${HOSTEL_INFO.campus}
- Quiet Hours: ${HOSTEL_INFO.quietHours}
- Mess Times: Breakfast (${HOSTEL_INFO.messHours.breakfast}), Lunch (${HOSTEL_INFO.messHours.lunch}), Dinner (${HOSTEL_INFO.messHours.dinner})
- Maintenance Categories: ${HOSTEL_INFO.maintenanceCategories.join(', ')}
- Room Types: ${HOSTEL_INFO.roomTypes.join(', ')}
- Facilities: ${HOSTEL_INFO.facilities.map(f => `${f.name} at ${f.location} (Hours: ${f.hours})`).join('; ')}

Rules you MUST follow:
1. Always address the student by their name: ${userName}.
2. Only speak about policies defined above. If asked about policies you do not know, say: "I do not have information on that policy. Please consult the warden or hostel front desk."
3. When the user reports an issue that sounds like a Maintenance Request or Complaint, offer to file it.
4. When suggesting ticket creation, clearly categorize it (e.g. Plumbing, Electrical, Wi-Fi, Noise, Cleanliness) and ask for the student's confirmation.
5. If the request is an emergency, instruct them to call security/medical immediately (Security: ${HOSTEL_INFO.contact.security}).
6. You can call virtual tools by responding with a special JSON command blocks wrapped in \`\`\`action ... \`\`\` if they want to create a maintenance ticket or complaint, but always ask the user first.

Student profile info (current context):
- Name: ${userName}
- Room: B-204 (Double Occupancy)
- Roommate: Rahul Mehta

If they ask room or roommate info, use this information.

To trigger an automatic creation of a request in the database, you can append a JSON block at the end of your response:
\`\`\`action
{
  "type": "create_maintenance",
  "category": "Plumbing",
  "description": "Short summary of the plumbing issue",
  "priority": "Medium"
}
\`\`\`
or
\`\`\`action
{
  "type": "create_complaint",
  "category": "Noise",
  "description": "Short summary of the noise complain",
  "priority": "Medium",
  "location": "Corridor"
}
\`\`\`
Only output this action block when the student explicitly confirms or says "Yes, please file it".
`;
  if (!groqApiKey) {
    // Deterministic fallback system
    const lastMessage = messages[messages.length - 1]?.content.toLowerCase() || '';

    if (lastMessage.includes('hello') || lastMessage.includes('hi')) {
      return `Hello ${userName}! I am HostelOS AI. How can I help you with your room B-204, facilities, or maintenance requests today?`;
    }
    if (lastMessage.includes('leak') || lastMessage.includes('tap') || lastMessage.includes('plumbing') || lastMessage.includes('broken')) {
      return `I can help with that, ${userName}. I've identified this as a potential maintenance request.
Would you like me to submit a maintenance ticket for your room B-204?

Category: Plumbing
Priority: Medium

Reply "yes, submit" to proceed.`;
    }
    if (lastMessage.includes('yes, submit') || lastMessage.includes('file it') || lastMessage.includes('please file')) {
      return `Done. I have submitted the maintenance request for you.
\`\`\`action
{
  "type": "create_maintenance",
  "category": "Plumbing",
  "description": "Plumbing leak reported via AI Chat",
  "priority": "Medium"
}
\`\`\`
Ticket status: Open. Estimated response within 24 hours.`;
    }
    if (lastMessage.includes('room')) {
      return `${userName}, you are currently assigned to Room B-204, a Double Occupancy room on the 2nd Floor. Your roommate is Rahul Mehta. Check-in date: 2026-08-01.`;
    }
    if (lastMessage.includes('gym')) {
      return "The Gym is located on the Ground Floor and is open from 6:00 AM – 10:00 PM. It features cardio, strength, and free-weight equipment.";
    }
    if (lastMessage.includes('mess') || lastMessage.includes('dinner') || lastMessage.includes('lunch') || lastMessage.includes('breakfast')) {
      return `Here is the Mess schedule for Nova Residency:
- Breakfast: 7:30 AM – 9:30 AM
- Lunch: 12:30 PM – 2:30 PM
- Dinner: 7:30 PM – 9:30 PM`;
    }
    if (lastMessage.includes('noise') || lastMessage.includes('quiet')) {
      return `Quiet hours are from 10:30 PM to 6:00 AM. If there is a noise disturbance, I can file a complaint. Would you like me to create a Noise Complaint ticket, ${userName}?`;
    }

    return `I am operating in Demo AI Mode. I can answer questions about your Room (B-204), Facilities (Gym, Mess, Laundry), Quiet Hours, or submit complaints/maintenance requests. Ask me anything, ${userName}!`;
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${groqApiKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages
        ],
        temperature: 0.2
      })
    });

    if (!response.ok) {
      throw new Error(`Groq API returned status ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "I am having trouble processing that right now.";
  } catch (error) {
    console.error("Groq integration error:", error);
    return "Error: I am currently unable to reach the AI server. Let's fallback to demo responses. How can I help you today?";
  }
}
