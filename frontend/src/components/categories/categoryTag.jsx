const CategoryTag = ({ name, color }) => {
    const style = color ? { backgroundColor: color } : undefined;

    return (
        <div
            className="px-2 py-2 rounded transition font-semibold text-white"
            style={style}>
            {name}
        </div>
    )

}

export default CategoryTag;