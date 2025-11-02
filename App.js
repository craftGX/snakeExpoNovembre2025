import React, { useEffect, useState, useRef } from "react";
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, StatusBar } from "react-native";

const { width, height } = Dimensions.get("window");
const BOARD_SIZE = 18;
const CELL_SIZE = Math.floor((width * 0.95) / BOARD_SIZE);
const BOARD_PIXEL_SIZE = CELL_SIZE * BOARD_SIZE;

const FLUO_GREEN = "#39ff14";
const FLUO_BLUE = "#00ffff";
const FLUO_PINK = "#ff08e8";
const FLUO_YELLOW = "#fbff00";
const FLUO_RED = "#ff073a";
const FLUO_ORANGE = "#ff9d00";
const BG = "#070311";

const INIT_SNAKE = [
  { x: 7, y: 9 },
  { x: 6, y: 9 },
  { x: 5, y: 9 },
];

function getRandomCell(blocked = []) {
  let x,
    y,
    blockedStr = blocked.map((cell) => `${cell.x},${cell.y}`);
  do {
    x = Math.floor(Math.random() * BOARD_SIZE);
    y = Math.floor(Math.random() * BOARD_SIZE);
  } while (blockedStr.includes(`${x},${y}`));
  return { x, y };
}

export default function App() {
  const [snake, setSnake] = useState(INIT_SNAKE);
  const [direction, setDirection] = useState({ x: 1, y: 0 });
  const [food, setFood] = useState(getRandomCell(INIT_SNAKE));
  const [bomb, setBomb] = useState(null);
  const [bonus, setBonus] = useState(null);
  const [speed, setSpeed] = useState(140);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const moveRef = useRef();
  moveRef.current = direction;

  useEffect(() => {
    if (bomb) {
      const timeout = setTimeout(() => {
        if (snake.some((s) => s.x === bomb.x && s.y === bomb.y)) setGameOver(true);
        setBomb(null);
      }, 5000);
      return () => clearTimeout(timeout);
    } else {
      const bombTimer = setTimeout(() => {
        setBomb(getRandomCell([...snake, food, ...(bonus ? [bonus] : [])]));
      }, 25000);
      return () => clearTimeout(bombTimer);
    }
  }, [bomb, snake, food, bonus]);

  useEffect(() => {
    if (bonus) {
      const timeout = setTimeout(() => setBonus(null), 7000);
      return () => clearTimeout(timeout);
    } else {
      const types = ["fast", "slow", "short"];
      const type = types[Math.floor(Math.random() * types.length)];
      const timer = setTimeout(() => {
        setBonus({
          ...getRandomCell([...snake, food, ...(bomb ? [bomb] : [])]),
          type,
        });
      }, 16000 + Math.floor(Math.random() * 12000));
      return () => clearTimeout(timer);
    }
  }, [bonus, snake, food, bomb]);

  useEffect(() => {
    if (gameOver) return;
    const interval = setInterval(() => {
      setSnake((prev) => {
        const head = { ...prev[0] };
        head.x += moveRef.current.x;
        head.y += moveRef.current.y;

        if (head.x < 0 || head.x >= BOARD_SIZE || head.y < 0 || head.y >= BOARD_SIZE) {
          setGameOver(true);
          return prev;
        }
        if (prev.some((cell) => cell.x === head.x && cell.y === head.y)) {
          setGameOver(true);
          return prev;
        }
        if (bomb && head.x === bomb.x && head.y === bomb.y) {
          setGameOver(true);
          return prev;
        }
        let newSnake = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          setScore((s) => s + 1);
          setFood(getRandomCell([...newSnake, ...(bomb ? [bomb] : []), ...(bonus ? [bonus] : [])]));
        } else {
          newSnake.pop();
        }
        if (bonus && head.x === bonus.x && head.y === bonus.y) {
          if (bonus.type === "fast") setSpeed(70);
          if (bonus.type === "slow") setSpeed(220);
          if (bonus.type === "short")
            newSnake = newSnake.slice(0, Math.max(1, newSnake.length - 3));
          setBonus(null);
          if (bonus.type === "fast" || bonus.type === "slow") setTimeout(() => setSpeed(140), 4000);
        }
        return newSnake;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [speed, bomb, food, bonus, gameOver]);

  const setDir = (dir) => {
    if (dir.x + direction.x === 0 && dir.y + direction.y === 0) return;
    setDirection(dir);
  };

  const restart = () => {
    setSnake(INIT_SNAKE);
    setDirection({ x: 1, y: 0 });
    setFood(getRandomCell(INIT_SNAKE));
    setBomb(null);
    setBonus(null);
    setSpeed(140);
    setScore(0);
    setGameOver(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />
      <View style={styles.header}>
        <Text style={styles.title}>SNAKE FLUO</Text>
        <Text style={styles.score}>Score : {score}</Text>
      </View>
      <View style={styles.main}>
        <View style={styles.board}>
          {Array.from({ length: BOARD_SIZE * BOARD_SIZE }).map((_, i) => {
            const x = i % BOARD_SIZE;
            const y = Math.floor(i / BOARD_SIZE);

            const isSnake = snake.some((s) => s.x === x && s.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;
            const isBomb = bomb && bomb.x === x && bomb.y === y;
            const isBonus = bonus && bonus.x === x && bonus.y === y;

            let bg = BG;
            if (isSnake) bg = FLUO_GREEN;
            if (isFood) bg = FLUO_PINK;
            if (isBomb) bg = FLUO_RED;
            if (isBonus) {
              if (bonus.type === "fast") bg = FLUO_BLUE;
              if (bonus.type === "slow") bg = FLUO_YELLOW;
              if (bonus.type === "short") bg = FLUO_ORANGE;
            }
            if (isHead) bg = "#fff";
            return (
              <View
                key={i}
                style={{
                  width: CELL_SIZE - 3,
                  height: CELL_SIZE - 3,
                  backgroundColor: bg,
                  margin: 1,
                  borderRadius: 8,
                }}
              />
            );
          })}
        </View>
        <View style={styles.infoBonus}>
          <Text style={styles.bonusText}>
            <Text style={{ color: FLUO_BLUE }}>Bleu: rapide{"  "}</Text>
            <Text style={{ color: FLUO_YELLOW }}>Jaune: lent{"  "}</Text>
            <Text style={{ color: FLUO_ORANGE }}>Orange: -3{"  "}</Text>
          </Text>
        </View>
      </View>
      <View style={styles.controls}>
        <TouchableOpacity onPress={() => setDir({ x: 0, y: -1 })}>
          <Text style={styles.btn}>▲</Text>
        </TouchableOpacity>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity onPress={() => setDir({ x: -1, y: 0 })}>
            <Text style={styles.btn}>◀</Text>
          </TouchableOpacity>
          <View style={{ width: CELL_SIZE }} />
          <TouchableOpacity onPress={() => setDir({ x: 1, y: 0 })}>
            <Text style={styles.btn}>▶</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => setDir({ x: 0, y: 1 })}>
          <Text style={styles.btn}>▼</Text>
        </TouchableOpacity>
      </View>
      {gameOver && (
        <TouchableOpacity style={styles.over} onPress={restart}>
          <Text style={styles.overText}>GAME OVER 🔄</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
    alignItems: "center",
    paddingTop: 16,
    justifyContent: "flex-start",
  },
  header: {
    alignItems: "center",
    marginTop: 6,
    marginBottom: 8,
  },
  title: {
    fontSize: 34,
    color: FLUO_GREEN,
    fontWeight: "bold",
    letterSpacing: 2,
    marginBottom: 2,
    textAlign: "center",
    textShadowColor: FLUO_BLUE,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  score: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },

  main: {
    alignItems: "center",
    justifyContent: "flex-start", // plus de flex/center, bloc remonte sous le score
    width: "100%",
    marginTop: 20, // 20px sous le bloc score/header
    marginBottom: 0,
  },
  board: {
    width: BOARD_PIXEL_SIZE,
    height: BOARD_PIXEL_SIZE,
    backgroundColor: "#171e2a",
    borderWidth: 3,
    borderColor: FLUO_GREEN,
    borderRadius: 18,
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    overflow: "hidden",
    alignSelf: "center",
  },
  infoBonus: {
    marginBottom: 0,
    marginTop: 1,
    alignItems: "center",
    justifyContent: "center",
    width: BOARD_PIXEL_SIZE,
  },

  bonusText: {
    fontSize: 13,
    color: "#fff",
    textAlign: "center",
    opacity: 0.8,
    fontWeight: "500",
    letterSpacing: 0.3,
  },
  controls: {
    position: "absolute",
    bottom: 36,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
    paddingBottom: 0,
  },
  btn: {
    fontSize: 38,
    color: FLUO_BLUE,
    backgroundColor: "#151d23",
    borderRadius: 28,
    borderWidth: 2,
    borderColor: FLUO_GREEN,
    textAlign: "center",
    minWidth: 66,
    marginVertical: 9,
    marginHorizontal: 18,
    paddingVertical: 7,
    fontWeight: "bold",
    elevation: 4,
    shadowColor: "#fff",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.13,
    shadowRadius: 5,
  },
  over: {
    position: "absolute",
    top: "44%",
    left: "14%",
    right: "14%",
    backgroundColor: FLUO_RED,
    padding: 22,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: "#fff",
    elevation: 12,
    zIndex: 20,
    alignItems: "center",
  },
  overText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 27,
    textAlign: "center",
    letterSpacing: 1,
  },
});
