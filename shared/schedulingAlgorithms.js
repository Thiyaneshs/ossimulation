/**
 * CPU Scheduling Algorithms
 * All algorithms return: { schedule: [], processes: [], metrics: {} }
 */

/**
 * FCFS - First Come First Serve (Non-preemptive)
 * Processes execute in order of arrival
 */
function fcfs(processes) {
  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
  const schedule = [];
  const result = [];
  let currentTime = 0;

  for (const process of sorted) {
    const startTime = Math.max(currentTime, process.arrivalTime);
    const completionTime = startTime + process.burstTime;
    const turnaroundTime = completionTime - process.arrivalTime;
    const waitingTime = turnaroundTime - process.burstTime;

    schedule.push({
      processId: process.id,
      startTime,
      endTime: completionTime,
      burstTime: process.burstTime,
    });

    result.push({
      id: process.id,
      arrivalTime: process.arrivalTime,
      burstTime: process.burstTime,
      completionTime,
      turnaroundTime,
      waitingTime,
    });

    currentTime = completionTime;
  }

  return {
    schedule,
    processes: result,
    metrics: calculateMetrics(result),
  };
}

/**
 * SJF - Shortest Job First (Non-preemptive)
 * Among ready processes, execute the one with shortest burst time
 */
function sjf(processes) {
  const schedule = [];
  const result = [];
  let currentTime = 0;
  const remaining = [...processes];

  while (remaining.length > 0) {
    // Find processes ready to execute
    const ready = remaining.filter((p) => p.arrivalTime <= currentTime);

    if (ready.length === 0) {
      // No process ready, jump to next arrival
      const nextArrival = remaining.reduce((min, p) =>
        p.arrivalTime < min ? p.arrivalTime : min
      );
      currentTime = nextArrival;
    } else {
      // Select process with shortest burst time
      const selected = ready.reduce((min, p) =>
        p.burstTime < min.burstTime ? p : min
      );

      const completionTime = currentTime + selected.burstTime;
      const turnaroundTime = completionTime - selected.arrivalTime;
      const waitingTime = turnaroundTime - selected.burstTime;

      schedule.push({
        processId: selected.id,
        startTime: currentTime,
        endTime: completionTime,
        burstTime: selected.burstTime,
      });

      result.push({
        id: selected.id,
        arrivalTime: selected.arrivalTime,
        burstTime: selected.burstTime,
        completionTime,
        turnaroundTime,
        waitingTime,
      });

      currentTime = completionTime;
      remaining.splice(remaining.indexOf(selected), 1);
    }
  }

  return {
    schedule,
    processes: result,
    metrics: calculateMetrics(result),
  };
}

/**
 * SRTF - Shortest Remaining Time First (Preemptive SJF)
 * At each time unit, execute the process with shortest remaining time
 */
function srtf(processes) {
  const schedule = [];
  const result = new Map();
  let currentTime = 0;
  const remaining = {};

  // Initialize remaining times
  for (const process of processes) {
    remaining[process.id] = {
      ...process,
      remainingTime: process.burstTime,
      completionTime: null,
      startTime: null,
      lastScheduleStart: null,
    };
    result.set(process.id, {
      id: process.id,
      arrivalTime: process.arrivalTime,
      burstTime: process.burstTime,
      completionTime: null,
      turnaroundTime: null,
      waitingTime: null,
    });
  }

  const maxTime = Math.max(...processes.map((p) => p.arrivalTime + p.burstTime));

  for (let time = 0; time <= maxTime; time++) {
    currentTime = time;

    // Find available processes
    const available = Object.values(remaining).filter(
      (p) => p.arrivalTime <= currentTime && p.remainingTime > 0
    );

    if (available.length === 0) continue;

    // Select process with shortest remaining time
    const selected = available.reduce((min, p) =>
      p.remainingTime < min.remainingTime ? p : min
    );

    if (selected.startTime === null) {
      selected.startTime = currentTime;
      selected.lastScheduleStart = currentTime;
    }

    selected.remainingTime -= 1;

    // Check if we need to add to schedule or continue current
    if (
      schedule.length === 0 ||
      schedule[schedule.length - 1].processId !== selected.id
    ) {
      schedule.push({
        processId: selected.id,
        startTime: currentTime,
        endTime: currentTime + 1,
        burstTime: 1,
      });
    } else {
      schedule[schedule.length - 1].endTime = currentTime + 1;
    }

    if (selected.remainingTime === 0 && selected.completionTime === null) {
      selected.completionTime = currentTime + 1;
      const turnaroundTime = selected.completionTime - selected.arrivalTime;
      const waitingTime = turnaroundTime - selected.burstTime;

      result.set(selected.id, {
        id: selected.id,
        arrivalTime: selected.arrivalTime,
        burstTime: selected.burstTime,
        completionTime: selected.completionTime,
        turnaroundTime,
        waitingTime,
      });
    }
  }

  // Merge adjacent schedule entries
  const mergedSchedule = [];
  for (const entry of schedule) {
    if (
      mergedSchedule.length > 0 &&
      mergedSchedule[mergedSchedule.length - 1].processId === entry.processId &&
      mergedSchedule[mergedSchedule.length - 1].endTime === entry.startTime
    ) {
      mergedSchedule[mergedSchedule.length - 1].endTime = entry.endTime;
    } else {
      mergedSchedule.push(entry);
    }
  }

  return {
    schedule: mergedSchedule,
    processes: Array.from(result.values()),
    metrics: calculateMetrics(Array.from(result.values())),
  };
}

/**
 * Priority Scheduling (Non-preemptive)
 * Lower priority number = higher priority
 */
function priorityScheduling(processes) {
  const schedule = [];
  const result = [];
  let currentTime = 0;
  const remaining = [...processes];

  while (remaining.length > 0) {
    // Find processes ready to execute
    const ready = remaining.filter((p) => p.arrivalTime <= currentTime);

    if (ready.length === 0) {
      const nextArrival = remaining.reduce((min, p) =>
        p.arrivalTime < min ? p.arrivalTime : min
      );
      currentTime = nextArrival;
    } else {
      // Select process with highest priority (lowest priority value)
      const selected = ready.reduce((max, p) =>
        (p.priority || 999) < (max.priority || 999) ? p : max
      );

      const completionTime = currentTime + selected.burstTime;
      const turnaroundTime = completionTime - selected.arrivalTime;
      const waitingTime = turnaroundTime - selected.burstTime;

      schedule.push({
        processId: selected.id,
        startTime: currentTime,
        endTime: completionTime,
        burstTime: selected.burstTime,
      });

      result.push({
        id: selected.id,
        arrivalTime: selected.arrivalTime,
        burstTime: selected.burstTime,
        completionTime,
        turnaroundTime,
        waitingTime,
      });

      currentTime = completionTime;
      remaining.splice(remaining.indexOf(selected), 1);
    }
  }

  return {
    schedule,
    processes: result,
    metrics: calculateMetrics(result),
  };
}

/**
 * Round Robin with Time Quantum
 * Preemptive: each process gets max timeQuantum time units
 */
function roundRobin(processes, timeQuantum = 2) {
  const schedule = [];
  const result = new Map();
  let currentTime = 0;
  const queue = [];
  const remaining = {};

  // Initialize
  for (const process of processes) {
    remaining[process.id] = {
      ...process,
      remainingTime: process.burstTime,
      completionTime: null,
    };
    result.set(process.id, {
      id: process.id,
      arrivalTime: process.arrivalTime,
      burstTime: process.burstTime,
      completionTime: null,
      turnaroundTime: null,
      waitingTime: null,
    });
  }

  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
  const maxTime = Math.max(...processes.map((p) => p.arrivalTime + p.burstTime));

  for (let time = 0; time <= maxTime; time++) {
    // Add newly arrived processes to queue
    for (const process of sorted) {
      if (process.arrivalTime === time && remaining[process.id].remainingTime > 0) {
        if (!queue.find((p) => p.id === process.id)) {
          queue.push(process);
        }
      }
    }

    if (queue.length === 0) continue;

    const process = queue.shift();
    const timeSlice = Math.min(timeQuantum, remaining[process.id].remainingTime);
    const startTime = time;
    const endTime = time + timeSlice;

    schedule.push({
      processId: process.id,
      startTime,
      endTime,
      burstTime: timeSlice,
    });

    remaining[process.id].remainingTime -= timeSlice;

    if (remaining[process.id].remainingTime > 0) {
      queue.push(process);
    } else {
      remaining[process.id].completionTime = endTime;
      const turnaroundTime = endTime - process.arrivalTime;
      const waitingTime = turnaroundTime - process.burstTime;

      result.set(process.id, {
        id: process.id,
        arrivalTime: process.arrivalTime,
        burstTime: process.burstTime,
        completionTime: endTime,
        turnaroundTime,
        waitingTime,
      });
    }

    currentTime = endTime;
  }

  return {
    schedule,
    processes: Array.from(result.values()),
    metrics: calculateMetrics(Array.from(result.values())),
  };
}

/**
 * Calculate performance metrics
 */
function calculateMetrics(processes) {
  const avgTurnaroundTime =
    processes.reduce((sum, p) => sum + p.turnaroundTime, 0) / processes.length;
  const avgWaitingTime =
    processes.reduce((sum, p) => sum + p.waitingTime, 0) / processes.length;

  const maxCompletionTime = Math.max(...processes.map((p) => p.completionTime));
  const totalBurstTime = processes.reduce((sum, p) => sum + p.burstTime, 0);
  const cpuUtilization = (totalBurstTime / maxCompletionTime) * 100;

  return {
    avgTurnaroundTime: parseFloat(avgTurnaroundTime.toFixed(2)),
    avgWaitingTime: parseFloat(avgWaitingTime.toFixed(2)),
    cpuUtilization: parseFloat(cpuUtilization.toFixed(2)),
  };
}

// Export for Node.js
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    fcfs,
    sjf,
    srtf,
    priorityScheduling,
    roundRobin,
    calculateMetrics,
  };
}
