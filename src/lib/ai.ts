import { HOSTEL_INFO } from './kb';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

// Demo fallback — used when Groq is unavailable or key is missing
function demoFallback(messages: Message[], userName: string): string {
  const lastMessage = messages[messages.length - 1]?.content.toLowerCase() || '';

  if (lastMessage.includes('hello') || lastMessage.includes('hi')) {
    return `Hello ${userName}! I am HostelOS AI. How can I help you with your room B-204, facilities, or maintenance requests today?`;
  }
  if (lastMessage.includes('leak') || lastMessage.includes('tap') || lastMessage.includes('plumbing') || lastMessage.includes('broken') || lastMessage.includes('fan') || lastMessage.includes('repair')) {
    return `I can help with that, ${userName}. I've identified this as a potential maintenance request.\nWould you like me to submit a maintenance ticket for your room B-204?\n\nCategory: Plumbing/Electrical\nPriority: Medium\n\nReply "yes, submit" to proceed.`;
  }
  if (lastMessage.includes('yes, submit') || lastMessage.includes('file it') || lastMessage.includes('please file') || lastMessage.includes('yes please') || lastMessage.includes('go ahead')) {
    return `Done. I have submitted the maintenance request for you.\n\`\`\`action\n{\n  "type": "create_maintenance",\n  "category": "Plumbing",\n  "description": "Maintenance request submitted via AI Chat",\n  "priority": "Medium"\n}\n\`\`\`\nTicket status: Open. Estimated response within 24 hours.`;
  }
  if (lastMessage.includes('room') || lastMessage.includes('roommate') || lastMessage.includes('b-204') || lastMessage.includes('my room')) {
    return `${userName}, you are assigned to Room B-204, a Double Occupancy room on the 2nd Floor. Your roommate is Rahul Mehta. Check-in date: 2026-08-01.`;
  }
  if (lastMessage.includes('gym')) {
    return `The Gym is on the Ground Floor, open 6:00 AM – 10:00 PM. Equipment: cardio machines, strength training, and free weights.`;
  }
  if (lastMessage.includes('mess') || lastMessage.includes('food') || lastMessage.includes('dining') || lastMessage.includes('dinner') || lastMessage.includes('lunch') || lastMessage.includes('breakfast') || lastMessage.includes('open')) {
    return `Here is the Mess / Dining Hall schedule at Nova Residency:\n\n🍳 Breakfast: 7:30 AM – 9:30 AM\n🍱 Lunch: 12:30 PM – 2:30 PM\n🍽 Dinner: 7:30 PM – 9:30 PM\n\nLocation: Ground Floor`;
  }
  if (lastMessage.includes('noise') || lastMessage.includes('quiet') || lastMessage.includes('loud')) {
    return `Quiet hours are from 10:30 PM to 6:00 AM, ${userName}. If there is a disturbance, I can file a noise complaint. Reply "yes, file complaint" to proceed.`;
  }
  if (lastMessage.includes('yes, file') || lastMessage.includes('file complaint')) {
    return `Filing noise complaint now.\n\`\`\`action\n{\n  "type": "create_complaint",\n  "category": "Noise",\n  "description": "Noise disturbance reported via AI chat during quiet hours",\n  "priority": "Medium",\n  "location": "Block B Corridor"\n}\n\`\`\`\nComplaint submitted successfully.`;
  }
  if (lastMessage.includes('laundry') || lastMessage.includes('wash')) {
    return `The Laundry Room is in the Basement and is open 24/7. Washing machines and dryers are available for all students.`;
  }
  if (lastMessage.includes('wifi') || lastMessage.includes('wi-fi') || lastMessage.includes('internet')) {
    return `Wi-Fi is available 24/7 across all blocks. If you're facing connectivity issues, I can raise a Wi-Fi complaint. Would you like me to?`;
  }
  if (lastMessage.includes('medical') || lastMessage.includes('doctor') || lastMessage.includes('health')) {
    return `The Medical Room is on the Ground Floor, open 9:00 AM – 5:00 PM. For emergencies, call Security at ${HOSTEL_INFO.contact.security} immediately.`;
  }
  if (lastMessage.includes('security') || lastMessage.includes('emergency') || lastMessage.includes('safe')) {
    return `Security is available 24/7 at the Main Gate. Emergency contact: ${HOSTEL_INFO.contact.security}. For medical emergencies call: ${HOSTEL_INFO.contact.emergency}.`;
  }
  if (lastMessage.includes('facility') || lastMessage.includes('facilities') || lastMessage.includes('what is available') || lastMessage.includes('amenities')) {
    return `Nova Residency facilities include:\n• 🏋️ Gym (Ground Floor, 6AM–10PM)\n• 🍽 Mess/Dining (Ground Floor, see schedule)\n• 📚 Reading Room (1st Floor, 8AM–12AM)\n• 🧺 Laundry (Basement, 24/7)\n• 🛋 Common Room (1st Floor, 24/7)\n• 🏥 Medical Room (Ground Floor, 9AM–5PM)\n• 📶 Wi-Fi (All Blocks, 24/7)\n• 🚗 Parking (Annex B, 24/7)\n• 🔒 Security (Main Gate, 24/7)`;
  }

  return `I'm HostelOS AI for Nova Residency. I can help you with:\n• Mess timings & facilities\n• Your room info (B-204)\n• Filing maintenance requests\n• Submitting complaints\n• Hostel policies & quiet hours\n\nWhat would you like to know, ${userName}?`;
}

export async function askAI(messages: Message[], userName: string = 'Student'): Promise<string> {
  // Always read key dynamically so it reflects env reloads
  const groqApiKey = process.env.GROQ_API_KEY;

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
4. When suggesting ticket creation, clearly categorize it and ask for the student's confirmation.
5. If the request is an emergency, instruct them to call security immediately (Security: ${HOSTEL_INFO.contact.security}).

Student profile:
- Name: ${userName}
- Room: B-204 (Double Occupancy)
- Roommate: Rahul Mehta

To trigger automatic DB creation, append an action block ONLY when student confirms:
\`\`\`action
{
  "type": "create_maintenance",
  "category": "Plumbing",
  "description": "Issue description",
  "priority": "Medium"
}
\`\`\`
or
\`\`\`action
{
  "type": "create_complaint",
  "category": "Noise",
  "description": "Issue description",
  "priority": "Medium",
  "location": "Location"
}
\`\`\`
Only output action blocks when the student explicitly confirms.
`;

  // If no API key, use demo fallback
  if (!groqApiKey) {
    return demoFallback(messages, userName);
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
        temperature: 0.2,
        max_tokens: 512
      })
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.error(`Groq API error ${response.status}:`, errBody);
      // Fall through to demo fallback on API error
      return demoFallback(messages, userName);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || demoFallback(messages, userName);
  } catch (error) {
    console.error('Groq integration error:', error);
    // Always fall back gracefully instead of showing an error
    return demoFallback(messages, userName);
  }
}
