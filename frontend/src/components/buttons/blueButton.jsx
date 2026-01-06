const BlueButton = ({ text, classAttr = null, onClickFunction = null, isActive = false }) => {
    const base = "px-2 py-2 rounded hover:cursor-pointer transition font-semibold";
    const activeClasses = "bg-blue-800 text-white scale-105 shadow-md";
    const inactiveClasses = "bg-blue-600 text-white hover:scale-102";

    const className = `${isActive ? activeClasses : inactiveClasses} ${base}${classAttr ? ' ' + classAttr : ''}`;

    return (
        <button
            className={className}
            onClick={onClickFunction}
            aria-pressed={isActive}
        >
            {text}
        </button>
    )
}

export default BlueButton;