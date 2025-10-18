import React, { useState, useEffect, useRef } from "react";
import "./CountdownTimer.css";

const initialFlags = {
  Div3Flag: true,
  PrepFlag: false,
  SharkFlag: false,
  Div1Flag: false,
};

const sequenceTimers = {
  1: 300,
  2: 299,
  3: 299,
};

const flagDisplaySize = 80;

const CountdownTimer = () => {
  const [mode, setMode] = useState("welcome");
  const [sequence, setSequence] = useState(1);
  const [timeLeft, setTimeLeft] = useState(sequenceTimers[1]);
  const [isRunning, setIsRunning] = useState(false);
  const [flagStates, setFlagStates] = useState(initialFlags);
  const [message, setMessage] = useState(
    "Prepare to Raise the Division 3 Flag"
  );
  const [nextIntervalCountdown, setNextIntervalCountdown] = useState(null);
  const [confirmedStartTime, setConfirmedStartTime] = useState(null);
  const [waitTimeLeft, setWaitTimeLeft] = useState(null);
  const [nextUpFlag, setNextUpFlag] = useState(null);
  const [nextDownFlag, setNextDownFlag] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showConfirmation, setShowConfirmation] = useState(null);

  const [hour, setHour] = useState("01");
  const [minute, setMinute] = useState("00");
  const [second, setSecond] = useState("00");
  const [ampm, setAmPm] = useState("AM");

  const audioShortRef = useRef(null);
  const audioLongRef = useRef(null);
  const audioTenCountRef = useRef(null);
  const tenCountPlayedRef = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatGPSTime = (date) => {
    return date.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const convertTo24Hour = (h, m, s, ap) => {
    let hour24 = parseInt(h, 10);
    if (ap === "PM" && hour24 !== 12) hour24 += 12;
    if (ap === "AM" && hour24 === 12) hour24 = 0;
    return { hour: hour24, minute: parseInt(m, 10), second: parseInt(s, 10) };
  };

  useEffect(() => {
    if (!confirmedStartTime || mode !== "preStart") return;

    const updateWait = () => {
      const now = new Date();
      const [hStr, mStr, sStr] = confirmedStartTime.split(":");
      if (!hStr || !mStr || !sStr) return;

      const {
        hour: hour24,
        minute: m,
        second: s,
      } = convertTo24Hour(hStr, mStr, sStr, ampm);

      const target = new Date(now);
      target.setHours(hour24, m, s, 0);
      if (target <= now) target.setDate(target.getDate() + 1);

      const diffSec = Math.max(0, Math.floor((target - now) / 1000));

      setWaitTimeLeft(diffSec);
      setTimeLeft(diffSec);
      setMessage("Prepare to Raise the Division 3 Flag");
      setFlagStates({
        Div3Flag: false,
        PrepFlag: false,
        SharkFlag: false,
        Div1Flag: false,
      });
      setNextUpFlag("Div3Flag");
      setNextDownFlag(null);
      setIsRunning(false);
      setNextIntervalCountdown(diffSec > 0 ? diffSec : null);

      if (diffSec === 0) {
        setMode("sequence");
        setSequence(1);
        setTimeLeft(sequenceTimers[1]);
        setMessage("Prepare to Raise the Prep Flag");
        setFlagStates(initialFlags);
        setNextUpFlag("PrepFlag");
        setNextDownFlag(null);
        setIsRunning(true);
        setWaitTimeLeft(null);
        setNextIntervalCountdown(300);
      }
    };
    updateWait();
    const interval = setInterval(updateWait, 1000);
    return () => clearInterval(interval);
  }, [confirmedStartTime, mode, ampm]);

  const playShortHorn = () => {
    if (audioShortRef.current) {
      audioShortRef.current.currentTime = 0;
      audioShortRef.current.play();
    }
  };

  const playLongHorn = () => {
    if (audioLongRef.current) {
      audioLongRef.current.currentTime = 0;
      audioLongRef.current.play();
    }
  };

  const playTenCount = () => {
    if (audioTenCountRef.current) {
      audioTenCountRef.current.currentTime = 0;
      audioTenCountRef.current.play();
    }
  };

  useEffect(() => {
    if (timeLeft !== 10) tenCountPlayedRef.current = false;
    if (timeLeft === 10 && !tenCountPlayedRef.current) {
      playTenCount();
      tenCountPlayedRef.current = true;
    }
  }, [timeLeft]);

  useEffect(() => {
    if (!isRunning) {
      setNextIntervalCountdown(null);
      return;
    }
    const significantTimes = [240, 60, 0];
    const upcomingTimes = significantTimes.filter((t) => t <= timeLeft);
    if (upcomingTimes.length > 0) {
      let nextTime = Math.max(...upcomingTimes);
      setNextIntervalCountdown(timeLeft - nextTime);
    } else {
      setNextIntervalCountdown(null);
    }
  }, [timeLeft, isRunning]);

  useEffect(() => {
    if (!isRunning) return;
    if (timeLeft === 0) return;
    const timer = setTimeout(() => {
      setTimeLeft((t) => Math.max(t - 1, 0));
    }, 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, isRunning]);

  useEffect(() => {
    if (!isRunning || timeLeft !== 0) return;

    switch (sequence) {
      case 1:
        setFlagStates({
          Div3Flag: false,
          PrepFlag: false,
          SharkFlag: true,
          Div1Flag: false,
        });
        setSequence(2);
        setTimeLeft(sequenceTimers[2]);
        setMessage("Prepare to Raise the Prep Flag");
        setNextIntervalCountdown(sequenceTimers[2]);
        playShortHorn();
        break;
      case 2:
        setFlagStates({
          Div3Flag: false,
          PrepFlag: false,
          SharkFlag: false,
          Div1Flag: true,
        });
        setSequence(3);
        setTimeLeft(sequenceTimers[3]);
        setMessage("Prepare to Raise the Prep Flag");
        setNextIntervalCountdown(sequenceTimers[3]);
        playShortHorn();
        break;
      case 3:
        setFlagStates({
          Div3Flag: false,
          PrepFlag: false,
          SharkFlag: false,
          Div1Flag: false,
        });
        setMessage("Sequence Complete");
        setIsRunning(false);
        setNextIntervalCountdown(null);
        playShortHorn();
        break;
    }
  }, [timeLeft, isRunning, sequence]);

  useEffect(() => {
    if (!isRunning) return;

    if (timeLeft === 300) {
      setMessage("Prepare to Raise the Prep Flag");
      playShortHorn();
    } else if (timeLeft === 240) {
      setMessage("Prepare to Lower the Prep Flag");
      setFlagStates((prev) => ({ ...prev, PrepFlag: true }));
      playShortHorn();
    } else if (timeLeft === 60) {
      setMessage(
        "Prepare to Lower the Division 3 Flag and Raise the Shark Flag"
      );
      setFlagStates((prev) => ({ ...prev, PrepFlag: false }));
      playLongHorn();
    }
  }, [timeLeft, isRunning]);

  useEffect(() => {
    if (mode === "preStart") {
      setNextUpFlag("Div3Flag");
      setNextDownFlag(null);
      return;
    }
    if (mode !== "sequence") {
      setNextUpFlag(null);
      setNextDownFlag(null);
      return;
    }
    const inRange = (start, end, value) => value <= start && value > end;
    switch (sequence) {
      case 1:
        if (inRange(300, 240, timeLeft)) setNextUpFlag("PrepFlag");
        else if (inRange(240, 60, timeLeft)) {
          setNextUpFlag(null);
          setNextDownFlag("PrepFlag");
        } else if (inRange(60, 0, timeLeft)) {
          setNextUpFlag("SharkFlag");
          setNextDownFlag("Div3Flag");
        } else {
          setNextUpFlag(null);
          setNextDownFlag(null);
        }
        break;
      case 2:
        if (inRange(299, 239, timeLeft)) setNextUpFlag("PrepFlag");
        else if (inRange(239, 59, timeLeft)) {
          setNextUpFlag(null);
          setNextDownFlag("PrepFlag");
        } else if (inRange(59, 0, timeLeft)) {
          setNextUpFlag("Div1Flag");
          setNextDownFlag("SharkFlag");
        } else {
          setNextUpFlag(null);
          setNextDownFlag(null);
        }
        break;
      case 3:
        if (inRange(299, 239, timeLeft)) setNextUpFlag("PrepFlag");
        else if (inRange(239, 59, timeLeft)) {
          setNextUpFlag(null);
          setNextDownFlag("PrepFlag");
        } else if (inRange(59, 0, timeLeft)) {
          setNextUpFlag(null);
          setNextDownFlag("Div1Flag");
        } else {
          setNextUpFlag(null);
          setNextDownFlag(null);
        }
        break;
      default:
        setNextUpFlag(null);
        setNextDownFlag(null);
    }
  }, [timeLeft, sequence, mode]);

  const handleManualStart = () => {
    setMode("sequence");
    setSequence(1);
    setTimeLeft(sequenceTimers[1]);
    setFlagStates(initialFlags);
    setMessage("Prepare to Raise the Division 3 Flag");
    setIsRunning(false);
    setNextUpFlag("Div3Flag");
    setNextDownFlag(null);
    setNextIntervalCountdown(sequenceTimers[1]);
  };

  const handleStart = () => setIsRunning(true);
  const handlePostpone = () =>
    setShowConfirmation({ message: "Postpone the timer?", action: "postpone" });
  const handleSequenceReset = () =>
    setShowConfirmation({
      message: "Reset current sequence?",
      action: "sequenceReset",
    });
  const handleFullReset = () =>
    setShowConfirmation({
      message: "Reset full timer and return to start screen?",
      action: "fullReset",
    });

  const onConfirm = () => {
    if (!showConfirmation) return;
    switch (showConfirmation.action) {
      case "postpone":
        setIsRunning(false);
        break;
      case "sequenceReset":
        setTimeLeft(sequenceTimers[sequence]);
        setFlagStates(
          sequence === 1
            ? initialFlags
            : sequence === 2
            ? {
                Div3Flag: false,
                PrepFlag: false,
                SharkFlag: true,
                Div1Flag: false,
              }
            : {
                Div3Flag: false,
                PrepFlag: false,
                SharkFlag: false,
                Div1Flag: true,
              }
        );
        setMessage("Prepare to Raise the Prep Flag");
        setIsRunning(false);
        setNextUpFlag(sequence === 1 ? "Div3Flag" : "PrepFlag");
        setNextDownFlag(null);
        setNextIntervalCountdown(sequenceTimers[sequence]);
        break;
      case "fullReset":
        setSequence(1);
        setTimeLeft(sequenceTimers[1]);
        setFlagStates(initialFlags);
        setMessage("");
        setMode("welcome");
        setConfirmedStartTime(null);
        setWaitTimeLeft(null);
        setNextUpFlag(null);
        setNextDownFlag(null);
        setIsRunning(false);
        setNextIntervalCountdown(null);
        break;
    }
    setShowConfirmation(null);
  };

  const onCancel = () => setShowConfirmation(null);

  const renderFlag = (flagKey, raised) => {
    const isNextUp = !raised && nextUpFlag === flagKey;
    const isNextDown = raised && nextDownFlag === flagKey;
    let size =
      isNextUp || isNextDown ? flagDisplaySize : flagDisplaySize * 0.75;
    let opacity = isNextUp || isNextDown ? 1 : raised ? 1 : 0.3;
    const label = isNextUp ? "Next Up" : isNextDown ? "Next Down" : null;
    return (
      <div key={flagKey} className="flag-item" style={{ opacity }}>
        <img
          src={`${flagKey}.png`}
          alt={flagKey}
          style={{ width: size, transition: "all 0.3s ease-in-out" }}
        />
        {label && <div className="flag-label">{label}</div>}
      </div>
    );
  };

  const loweredFlags = Object.keys(flagStates).filter(
    (flag) => !flagStates[flag]
  );
  const raisedFlags = Object.keys(flagStates).filter(
    (flag) => flagStates[flag]
  );

  const sortedLowered =
    nextUpFlag && loweredFlags.includes(nextUpFlag)
      ? [nextUpFlag, ...loweredFlags.filter((f) => f !== nextUpFlag)]
      : loweredFlags;

  const sortedRaised =
    nextDownFlag && raisedFlags.includes(nextDownFlag)
      ? [nextDownFlag, ...raisedFlags.filter((f) => f !== nextDownFlag)]
      : raisedFlags;

  if (mode === "welcome") {
    return (
      <div className="countdown-container">
        <h1>Welcome to Rabbit RC Timer</h1>
        <button
          onClick={() => {
            setMode("manual");
            handleManualStart();
          }}
        >
          Manual Start
        </button>
        <button onClick={() => setMode("timeStart")}>Time Start</button>
        <div className="gps-time">
          Current GPS Time: {formatGPSTime(currentTime)}
        </div>
      </div>
    );
  }

  if (mode === "timeStart") {
    return (
      <div className="countdown-container">
        <h2>Select Start Time</h2>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 10,
            marginTop: 10,
          }}
        >
          <select value={hour} onChange={(e) => setHour(e.target.value)}>
            {[...Array(12).keys()].map((i) => {
              const val = (i + 1).toString().padStart(2, "0");
              return (
                <option key={val} value={val}>
                  {val}
                </option>
              );
            })}
          </select>
          <span>:</span>
          <select value={minute} onChange={(e) => setMinute(e.target.value)}>
            {[...Array(61).keys()].map((i) => {
              const val = i.toString().padStart(2, "0");
              return (
                <option key={val} value={val}>
                  {val}
                </option>
              );
            })}
          </select>
          <span>:</span>
          <select value={second} onChange={(e) => setSecond(e.target.value)}>
            {["00", "30"].map((val) => (
              <option key={val} value={val}>
                {val}
              </option>
            ))}
          </select>
          <select value={ampm} onChange={(e) => setAmPm(e.target.value)}>
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>
        </div>
        <div className="gps-time">
          Current GPS Time: {formatGPSTime(currentTime)}
        </div>
        <div>
          <button
            onClick={() => {
              const timeString = `${hour}:${minute}:${second}`;
              setConfirmedStartTime(timeString);
              setMode("preStart");
            }}
          >
            Confirm
          </button>
          <button
            onClick={() => {
              setMode("welcome");
              setConfirmedStartTime(null);
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="countdown-container">
      <div className="gps-time">GPS Time: {formatGPSTime(currentTime)}</div>
      <h2>
        Rabbit RC Timer -{" "}
        {mode === "preStart"
          ? "Pre-Start"
          : mode === "sequence"
          ? `Sequence ${sequence}`
          : mode}
      </h2>
      <div className="timer-display">{formatTime(timeLeft)}</div>
      <p className="timer-message">
        {message}{" "}
        {nextIntervalCountdown !== null
          ? ` in ${formatTime(nextIntervalCountdown)}`
          : ""}
      </p>

      <div className="flags-section">
        <h3>Raised Flags</h3>
        <div className="flags-grid">
          {sortedRaised.map((flag) => renderFlag(flag, true))}
        </div>
      </div>

      <div className="flags-section">
        <h3>Lowered Flags</h3>
        <div className="flags-grid">
          {sortedLowered.map((flag) => renderFlag(flag, false))}
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        {!isRunning && mode === "sequence" && (
          <button onClick={handleStart}>Start</button>
        )}
        {isRunning && <button onClick={handlePostpone}>Postpone</button>}
        <button onClick={handleSequenceReset}>Sequence Reset</button>
        <button onClick={handleFullReset}>Full Reset</button>
      </div>

      {showConfirmation && (
        <div className="confirmation-overlay">
          <div className="confirmation-box">
            <p>{showConfirmation.message}</p>
            <button onClick={onConfirm}>Yes</button>
            <button onClick={onCancel}>No</button>
          </div>
        </div>
      )}

      <audio ref={audioShortRef} src="horn-short.mp3" preload="auto" />
      <audio ref={audioLongRef} src="horn-long.mp3" preload="auto" />
      <audio ref={audioTenCountRef} src="10 count.mp3" preload="auto" />
    </div>
  );
};

export default CountdownTimer;
