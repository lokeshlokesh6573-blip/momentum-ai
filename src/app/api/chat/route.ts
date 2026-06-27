import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // 1. Save user message to database
    const { error: userMsgError } = await supabase.from("chat_messages").insert({
      user_id: user.id,
      content: message,
      role: "user",
    });

    if (userMsgError) throw userMsgError;

    // 2. Prepare for streaming response
    // For now, we'll simulate a professional coach response.
    // In a production app, you'd call OpenAI/Anthropic/Gemini here.
    const responses = [
      "I've analyzed your current trajectory. ",
      "To optimize your Momentum Score, I recommend focusing on your primary goal. ",
      "Your recent activity shows high technical velocity, but we should balance it with strategic planning. ",
      "Try breaking down your largest task into 15-minute high-intensity sprints. ",
      "I am here to assist your peak performance window. What's the next directive?"
    ];
    
    const fullResponse = responses.join(" ");

    // 3. Save assistant response to database (in a real streaming app, you'd do this after stream completes)
    await supabase.from("chat_messages").insert({
      user_id: user.id,
      content: fullResponse,
      role: "assistant",
    });

    // 4. Return streaming response simulation
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        for (const word of fullResponse.split(" ")) {
          controller.enqueue(encoder.encode(word + " "));
          await new Promise((resolve) => setTimeout(resolve, 30)); // Simulation speed
        }
        controller.close();
      },
    });

    return new Response(stream);

  } catch (error: any) {
    console.error("CHAT_ERROR", error);
    return new NextResponse(error.message || "Internal error", { status: 500 });
  }
}

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return new NextResponse("Unauthorized", { status: 401 });

    const { data: messages, error } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    if (error) throw error;

    return NextResponse.json(messages);
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
}
