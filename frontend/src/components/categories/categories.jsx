import CategoryButton from "./categoryButton";
import BlueButton from "../buttons/blueButton";
import { toast } from "react-toastify";
import { useState, useEffect } from "react";
import WhiteButton from "../buttons/whiteButton";
import { API_BASE_URL } from "../../config";

const Categories = ({ categoriesReceived, categories: categoriesProp, onCategoryAdded, onCategoryClick, selectedCategoryId }) => {
    const [addCategory, setAddCategory] = useState(false);
    const [categoryName, setCategoryName] = useState("");
    const [categoryColor, setCategoryColor] = useState("#FF5733");
    const [categories, setCategories] = useState(categoriesProp || categoriesReceived || []);

    useEffect(() => {
        if (categoriesProp) {
            setCategories(categoriesProp);
            return;
        }
        if (categoriesReceived) {
            setCategories(categoriesReceived);
        }
    }, [categoriesProp, categoriesReceived]);


    const addCategoryFunc = async (e) => {
        e.preventDefault();

        if (!categoryName || typeof categoryName !== 'string' || categoryName.trim() === '') {
            toast.error('Category name cannot be empty', {
                position: "bottom-right",
                autoClose: 3000,
            });
            return;
        }

        const hexColorRegex = /^#([0-9A-Fa-f]{6})$/;
        if (!categoryColor || !hexColorRegex.test(categoryColor)) {
            toast.error('Category color must be a valid 6-digit hexadecimal (e.g. #ff542e)', {
                position: "bottom-right",
                autoClose: 3000,
            });
            return;
        }
        if (!categoryColor || typeof categoryColor !== 'string' || categoryColor.trim() === '') {
            toast.error('Category color cannot be empty', {
                position: "bottom-right",
                autoClose: 3000,
            });
            return;
        }

        const newCategoryJSON = {
            name: categoryName,
            color: categoryColor
        };
        try {
            const response = await fetch(`${API_BASE_URL}/categories/createCategory`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newCategoryJSON),
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Category added successfully!', {
                    position: "bottom-right",
                    autoClose: 3000,
                });
                setAddCategory(false);
                if (onCategoryAdded) {
                    onCategoryAdded();
                }
            } else {
                toast.error(`Error adding category: ${data.detail}`, {
                    position: "bottom-right",
                    autoClose: 3000,
                });
            }
        } catch (error) {
            toast.error(`There was an error when adding the category.`, {
                position: "bottom-right",
                autoClose: 3000,
            });
        }
    }

    return (
        <div className="mb-2 mt-2">
            <div className="w-full flex flex-row justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800"> Categories </h1>
                {!addCategory && (
                    <BlueButton text={"Add Category"} classAttr={"hover:bg-blue-400"} onClickFunction={() => setAddCategory(true)} />
                )}
                {addCategory && (
                    <div className="flex flex-row">
                        <WhiteButton text={"Cancel"} classAttr={"hover:bg-gray-300 mr-2"} onClick={() => setAddCategory(false)} />
                        <BlueButton text={"Confirm"} classAttr={"hover:bg-blue-400"} onClickFunction={addCategoryFunc} />
                    </div>
                )}
            </div>
            {addCategory && (
                <form className="mt-4 flex flex-row space-x-4 items-center" onSubmit={addCategoryFunc}>
                    <input
                        type="text" required
                        placeholder="Chores"
                        className="border border-gray-300 p-2 rounded-md w-full hover:border-blue-400 hover:shadow-sm transition-colors duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-400"
                        onChange={(e) => setCategoryName(e.target.value)}
                    />
                    <input type="color" required name="color" id="color" defaultValue="#FF5733" className="w-12 h-10 rounded-md p-1" onChange={(e) => setCategoryColor(e.target.value)} />
                </form>
            )}
                <div>
                <div className="grid grid-cols-3 gap-4 mt-4">
                    {categories.map(cat => (
                        <CategoryButton key={cat.id} name={cat.name} color={cat.color} isActive={typeof selectedCategoryId !== 'undefined' && selectedCategoryId === cat.id} onClickFunction={() => { if (typeof onCategoryClick === 'function') onCategoryClick(cat.id); }} />
                    ))}
                </div>
            </div>
        </div>

    )
}

export default Categories;