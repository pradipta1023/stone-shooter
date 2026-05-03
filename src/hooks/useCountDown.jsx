import { useEffect, useState } from "react";

const useCountDown = (initialSeconds) => {
  const [timeLeft, setTimeLeft] = useState(initialSeconds.current);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalId);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return [timeLeft, setTimeLeft];
};

export default useCountDown;
