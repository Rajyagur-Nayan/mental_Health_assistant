import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import WebSocket from "ws";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export async function POST(req: NextRequest) {
  try {
    const { audioData } = await req.json();

    // Connect to AssemblyAI for transcription
    const assemblySocket = new WebSocket(
      `wss://api.assemblyai.com/v2/realtime/ws?sample_rate=16000`,
      { headers: { Authorization: process.env.ASSEMBLYAI_API_KEY! } }
    );

    return new Promise((resolve, reject) => {
      assemblySocket.on("open", () => {
        assemblySocket.send(JSON.stringify({ audio_data: audioData }));
      });

      assemblySocket.on("message", async (msg) => {
        const res = JSON.parse(msg.toString());
        if (res.text) {
          const transcript = res.text;

          // Ask GPT for a detailed medical response
          const gptResponse = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content:
                  "You are a helpful and safe medical assistant. Answer medical queries accurately, provide possible explanations, and suggest that the patient consults a doctor for diagnosis. Do not give dangerous instructions or prescriptions.",
              },
              { role: "user", content: transcript },
            ],
          });

          const aiReply = gptResponse.choices[0].message?.content || "";

          // Convert AI reply into TTS audio
          const speech = await openai.audio.speech.create({
            model: "gpt-4o-mini-tts",
            voice: "alloy",
            input: aiReply,
          });
          const audioBuffer = Buffer.from(await speech.arrayBuffer());

          resolve(
            NextResponse.json({
              transcript,
              aiReply,
              aiAudio: audioBuffer.toString("base64"),
            })
          );

          assemblySocket.close();
        }
      });

      assemblySocket.on("error", (err) => {
        reject(
          NextResponse.json(
            { error: "AssemblyAI WebSocket failed" },
            { status: 500 }
          )
        );
      });
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
