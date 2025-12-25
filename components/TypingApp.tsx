"use client";

import { useEffect, useState } from "react";
import SentenceDisplay from "./SentenceDisplay";
import TypingInput from "./TypingInput";

// Define your 4-5 sentences
const SENTENCE_POOL = [
  "The quick brown fox jumps over the lazy dog.",
  "Typing accurately is more important than typing fast.",
  "Practice every day to improve your typing speed.",
  "Consistency builds muscle memory over time.",
];

// Join them into a single block for the cycle
const CYCLE_TEXT = SENTENCE_POOL.join(" ");

type LetterStat = {
  correct: number;
  incorrect: number;
};

export default function TypingApp() {
  const [input, setInput] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [totalTyped, setTotalTyped] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [letterStats, setLetterStats] = useState<Record<string, LetterStat>>(
    {}
  );
  const [cycleCount, setCycleCount] = useState(1);
  const [currentText, setCurrentText] = useState(CYCLE_TEXT);
  const [mistakePositions, setMistakePositions] = useState<Set<number>>(
    new Set()
  );
  const [wpmHistory, setWpmHistory] = useState<number[]>([]);

  const isComplete = input === currentText;

  const accuracy =
    totalTyped === 0
      ? 100
      : Math.round(((totalTyped - errorCount) / totalTyped) * 100);

  const wpm = startTime
    ? Math.round(input.length / 5 / ((Date.now() - startTime) / 60000))
    : 0;

  const averageWpm =
    wpmHistory.length === 0
      ? 0
      : Math.round(wpmHistory.reduce((a, b) => a + b, 0) / wpmHistory.length);

  useEffect(() => {
    if (!isComplete || endTime) return;

    const finalWpm = Math.round(
      currentText.length / 5 / ((Date.now() - startTime!) / 60000)
    );

    setEndTime(Date.now());

    const handleNextCycle = async () => {
      // Store final WPM in history
      setWpmHistory((prev) => [...prev, finalWpm]);

      // Fetch new cycle text from Gemini API
      const newText = await fetchNewCycleText();
      const cycleText = newText.split("\n").join(" ");

      // Small pause
      await new Promise((r) => setTimeout(r, 1500));

      // Update state for next cycle
      setCycleCount((c) => c + 1);
      setCurrentText(cycleText);
      setInput("");
      setStartTime(null);
      setEndTime(null);
      // setTotalTyped(0);
      // setErrorCount(0);
      // setLetterStats({});
    };

    handleNextCycle();
  }, [isComplete, endTime]);

  function handleTyping(value: string) {
    if (!startTime) setStartTime(Date.now());

    const prevLength = input.length;
    const newLength = value.length;

    // User typed a new character
    if (newLength > prevLength) {
      const index = newLength - 1;
      const typedChar = value[index];
      const expectedChar = currentText[index];

      setTotalTyped((c) => c + 1);

      // If incorrect → mark this position as a mistake
      if (typedChar !== expectedChar) {
        setErrorCount((e) => e + 1);

        setMistakePositions((prev) => {
          const next = new Set(prev);
          next.add(index);
          return next;
        });

        setLetterStats((prev) => {
          const stats = prev[expectedChar] || { correct: 0, incorrect: 0 };
          return {
            ...prev,
            [expectedChar]: {
              correct: stats.correct,
              incorrect: stats.incorrect + 1,
            },
          };
        });
      } else {
        // Correct input
        // Only count as correct if this position was NOT previously mistaken
        setLetterStats((prev) => {
          const stats = prev[expectedChar] || { correct: 0, incorrect: 0 };

          return {
            ...prev,
            [expectedChar]: {
              correct: mistakePositions.has(index)
                ? stats.correct // correction → do NOT increment
                : stats.correct + 1,
              incorrect: stats.incorrect,
            },
          };
        });
      }
    }

    setInput(value);
  }

  async function fetchNewCycleText() {
    const prompt = `
    Generate 4–5 short typing practice sentences (5–12 words each).
    Return only the sentences separated by a newline. Do not repeat any of these sentences "${currentText}"
  `;

    const res = await fetch("/api/generateCycle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    const data = await res.json();
    return data.text as string;
  }

  function getLetterAccuracy(stat: LetterStat) {
    const total = stat.correct + stat.incorrect;
    if (total === 0) return 100;
    return Math.round((stat.correct / total) * 100);
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-3xl">
      <h1 className="text-3xl font-extrabold text-center">Typing Trainer</h1>

      <p className="text-gray-500 text-sm">
        version 1.0 by{" "}
        <a
          href="https://www.linkedin.com/in/john-mike-patay/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline font-medium"
        >
          John Mike Patay
        </a>
      </p>

      <p className="text-center text-sm text-gray-600">Cycle {cycleCount}</p>

      <div className="flex justify-between">
        <p className="bg-neutral-800 rounded-xl p-3 text-center font-semibold">
          WPM: {wpm}
        </p>
        <p className="bg-neutral-800 rounded-xl p-3 text-center font-semibold">
          Accuracy: {accuracy}%
        </p>
      </div>

      <SentenceDisplay sentence={currentText} input={input} />

      <TypingInput
        value={input}
        sentence={currentText}
        onChange={handleTyping}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {/* MOST COMMON TYPOS */}
        <div className="bg-neutral-800 rounded-xl p-6">
          <p className="text-sm tracking-widest text-gray-400 mb-4">
            MOST COMMON TYPOS
          </p>

          <div className="space-y-3">
            {Object.entries(letterStats)
              .filter(([, stat]) => stat.incorrect > 0)
              .sort(([, a], [, b]) => b.incorrect - a.incorrect)
              .slice(0, 5)
              .map(([letter, stat]) => {
                const accuracy = getLetterAccuracy(stat);
                const displayLetter = letter === " " ? "[space]" : letter;

                return (
                  <div
                    key={letter}
                    className="grid grid-cols-[40px_1fr_1fr] items-center text-sm"
                  >
                    {/* Letter */}
                    <span className="text-red-400 font-semibold">
                      {displayLetter}
                    </span>

                    {/* Accuracy */}
                    <span className="text-gray-300 text-right">
                      {accuracy}%
                    </span>

                    {/* Incorrect count */}
                    <span className="text-gray-500 text-right">
                      /{stat.incorrect}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {isComplete && endTime && (
        <div className="text-center mt-2">
          <p className="font-semibold text-green-600">Cycle Complete ✔</p>
          <p>
            Cicle WPM:{" "}
            {Math.round(
              currentText.length / 5 / ((endTime - startTime!) / 60000)
            )}
          </p>
          <p>Accuracy: {accuracy}%</p>
        </div>
      )}
    </div>
  );
}
