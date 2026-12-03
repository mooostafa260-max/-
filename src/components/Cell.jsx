// مكوّن الخانة الواحدة. بياخد props من المكوّن الأب (Board)
export default function Cell({ value, index, isWinning, disabled, onClick }) {
  const classes = ["cell", value || "", isWinning ? "win" : ""].join(" ");

  return (
    <button
      className={classes}
      disabled={disabled}
      onClick={onClick}
      aria-label={`خانة ${index + 1} ${value || "فاضية"}`}
    >
      {value && <span>{value}</span>}
    </button>
  );
}
