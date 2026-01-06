const CategoryButton = ({ name, color, onClickFunction, deleteButton = false, isActive, classAttr = null, }) => {
    const base = "px-2 py-2 rounded hover:cursor-pointer transition font-semibold";
    const activeClasses = `text-white scale-105 shadow-lg border-2 border-blue-400`;
    const inactiveClasses = `text-white hover:scale-105`;
    const className = `${isActive ? activeClasses : inactiveClasses} ${base}${classAttr ? ' ' + classAttr : ''}`;
    const style = color ? { backgroundColor: color } : undefined;

    return (
        <button
            type="button"
            className={className}
            onClick={onClickFunction}
            aria-pressed={isActive}
            style={style}>
            {name}
            {deleteButton && (
                <span className="ml-2 text-white font-bold">🗑️</span>
            )}
        </button>
    )

}

export default CategoryButton;