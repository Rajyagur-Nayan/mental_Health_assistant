"use client";

import Link from "next/link";
import { useState, useRef, useEffect, FC } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Doctor {
  name: string;
  specialty: string;
  image: string;
  location: string;
}

interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "error";
}

// Dummy doctor data
const doctorData: Doctor[] = [
  {
    name: "Dr. Evelyn Reed",
    specialty: "Cardiology",
    image: "https://placehold.co/100x100/A3BFFA/333?text=ER",
    location: "New York, NY",
  },
  {
    name: "Dr. Samuel Chen",
    specialty: "Neurology",
    image: "https://placehold.co/100x100/B2F2BB/333?text=SC",
    location: "San Francisco, CA",
  },
  {
    name: "Dr. Anika Sharma",
    specialty: "Dermatology",
    image: "https://placehold.co/100x100/F6C3A4/333?text=AS",
    location: "Chicago, IL",
  },
  {
    name: "Dr. Marcus Thorne",
    specialty: "Orthopedics",
    image: "https://placehold.co/100x100/D9A4F6/333?text=MT",
    location: "Houston, TX",
  },
  {
    name: "Dr. Olivia Kim",
    specialty: "Pediatrics",
    image: "https://placehold.co/100x100/F6A4D9/333?text=OK",
    location: "Miami, FL",
  },
  {
    name: "Dr. Benjamin Carter",
    specialty: "Cardiology",
    image: "https://placehold.co/100x100/A4F6F2/333?text=BC",
    location: "Boston, MA",
  },
  {
    name: "Dr. Sofia Garcia",
    specialty: "Neurology",
    image: "https://placehold.co/100x100/F2F2A4/333?text=SG",
    location: "Los Angeles, CA",
  },
  {
    name: "Dr. Liam O'Connell",
    specialty: "Dermatology",
    image: "https://placehold.co/100x100/A4CFF6/333?text=LO",
    location: "Seattle, WA",
  },
];

const Home: FC = () => {
  const [status, setStatus] = useState("Not Connected");
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const [aiResponse, setAiResponse] = useState<string[]>([]);
  const [sessionLog, setSessionLog] = useState<LogEntry[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>(doctorData);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState("Dr. Smith");
  const [profileEmail, setProfileEmail] = useState("dr.smith@example.com");
  const [profileAvatar, setProfileAvatar] = useState(
    "https://placehold.co/100x100"
  );

  const socketRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const lowerQuery = searchQuery.toLowerCase();
    setFilteredDoctors(
      lowerQuery === ""
        ? doctorData
        : doctorData.filter(
            (doc) =>
              doc.name.toLowerCase().includes(lowerQuery) ||
              doc.specialty.toLowerCase().includes(lowerQuery)
          )
    );
  }, [searchQuery]);

  const addLog = (message: string, type: "info" | "error" = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    setSessionLog((prev) => [...prev, { timestamp, message, type }]);
  };

  useEffect(() => {
    return () => stopSession();
  }, []);

  const startSession = async () => {
    setIsSessionActive(true);
    setStatus("Recording...");

    try {
      audioStreamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      mediaRecorderRef.current = new MediaRecorder(audioStreamRef.current);

      mediaRecorderRef.current.ondataavailable = async (event: BlobEvent) => {
        if (event.data.size > 0) {
          const reader = new FileReader();
          reader.onload = async () => {
            const base64Audio = (reader.result as string).split(",")[1];

            try {
              const res = await fetch("/api/conversation", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ audioData: base64Audio }),
              });

              const data = await res.json();

              if (data.transcript) {
                setTranscription((prev) => [
                  ...prev.slice(-20),
                  data.transcript,
                ]);
              }
              if (data.aiReply) {
                setAiResponse((prev) => [...prev.slice(-20), data.aiReply]);
              }
              if (data.aiAudio) {
                const audio = new Audio(
                  `data:audio/wav;base64,${data.aiAudio}`
                );
                audio.play();
              }
            } catch (err) {
              console.error("API error:", err);
              addLog("API error", "error");
            }
          };
          reader.readAsDataURL(event.data);
        }
      };

      mediaRecorderRef.current.start(1000); // chunk every 1s
      addLog("Recording started. Sending audio to AI...");
    } catch (err) {
      console.error("Mic error:", err);
      setStatus("Mic Error");
      setIsSessionActive(false);
    }
  };

  const stopSession = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    )
      mediaRecorderRef.current.stop();
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN)
      socketRef.current.send(JSON.stringify({ terminate_session: true }));
    socketRef.current?.close();
    audioStreamRef.current?.getTracks().forEach((track) => track.stop());

    socketRef.current = null;
    mediaRecorderRef.current = null;
    audioStreamRef.current = null;

    if (isSessionActive) {
      setIsSessionActive(false);
      setStatus("Disconnected");
      addLog("Session ended by user.");
    }
  };

  const getStatusColor = () => {
    if (status === "Connected") return "text-green-500";
    if (status === "Connecting...") return "text-yellow-500";
    if (status === "Not Connected" || status === "Disconnected")
      return "text-gray-500";
    return "text-red-500";
  };

  return (
    <div className="bg-gray-100 text-gray-800 font-sans flex flex-col h-screen">
      {/* Navbar */}
      <nav className="bg-white shadow-md w-full p-4 flex justify-between items-center z-10">
        <Link href="/" className="text-lg font-semibold text-gray-900">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-indigo-600">MediVoice AI</h1>
          </div>
        </Link>
        <div className="flex items-center space-x-4">
          <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
            <DialogTrigger asChild>
              <div className="flex items-center pl-4 border-l cursor-pointer">
                <img
                  className="w-9 h-9 rounded-full"
                  src={profileAvatar}
                  alt="User Avatar"
                />
                <p className="text-sm font-medium text-gray-700 ml-2 hidden sm:block">
                  {profileName}
                </p>
              </div>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Edit Profile</DialogTitle>
                <DialogDescription>
                  Update your profile information.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-sm font-medium">Name</label>
                  <Input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    type="email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <Button
                  className="w-full mt-2"
                  onClick={() => setIsProfileOpen(false)}
                >
                  Save
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </nav>

      <main className="flex-1 p-8 overflow-auto">
        <header className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
          <h2 className="text-3xl font-bold">Session Dashboard</h2>
          <div className="flex items-center space-x-4">
            <span className={`text-sm font-medium ${getStatusColor()}`}>
              Status: {status}
            </span>
            {!isSessionActive ? (
              <button
                onClick={startSession}
                className="px-4 py-2 font-semibold text-white bg-indigo-600 rounded-lg shadow-md hover:bg-indigo-700"
              >
                Start Session
              </button>
            ) : (
              <button
                onClick={stopSession}
                className="px-4 py-2 font-semibold text-white bg-red-600 rounded-lg shadow-md hover:bg-red-700"
              >
                End Session
              </button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-4">Live Transcription</h3>
            <div className="h-96 overflow-y-auto p-4 bg-gray-50 rounded-lg border">
              {transcription.length === 0 ? (
                <p className="text-gray-400">Waiting for audio...</p>
              ) : (
                transcription.map((text, i) => (
                  <p key={i} className="mb-2">
                    <span className="font-semibold text-gray-600">
                      Patient:
                    </span>{" "}
                    {text}
                  </p>
                ))
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-4">AI Assistant</h3>
            <div className="h-96 overflow-y-auto p-4 bg-indigo-50 rounded-lg border border-indigo-200 space-y-2">
              {aiResponse.length === 0 ? (
                <p className="text-gray-400">AI is standing by...</p>
              ) : (
                aiResponse.map((text, i) => (
                  <p key={i} className="p-3 bg-indigo-100 rounded-lg">
                    <span className="font-semibold text-indigo-700">
                      AI Assistant:
                    </span>{" "}
                    {text}
                  </p>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
          <div className="flex flex-col md:flex-row justify-between items-center mb-4">
            <h3 className="text-xl font-semibold">Find a Specialist</h3>
            <div className="relative mt-4 md:mt-0">
              <input
                type="text"
                placeholder="Search by name or specialty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              <svg
                className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                ></path>
              </svg>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-4">
            {filteredDoctors.length > 0 ? (
              filteredDoctors.map((doctor, i) => (
                <div
                  key={i}
                  className="bg-gray-50 p-4 rounded-lg border text-center shadow-sm hover:shadow-md transition-shadow"
                >
                  <img
                    src={doctor.image}
                    alt={doctor.name}
                    className="w-24 h-24 rounded-full mx-auto mb-3"
                  />
                  <h4 className="font-semibold text-lg">{doctor.name}</h4>
                  <p className="text-indigo-600">{doctor.specialty}</p>
                  <p className="text-gray-500 text-sm">{doctor.location}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 col-span-full text-center">
                No doctors found matching your search.
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
