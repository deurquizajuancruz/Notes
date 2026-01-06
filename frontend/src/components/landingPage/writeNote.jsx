import BlueButton from "../buttons/blueButton";
import CategoryButton from "../categories/categoryButton";
import { toast } from 'react-toastify';
import { useEffect, useState } from 'react';
import { API_BASE_URL } from "../../config";

const WriteNote = ({ onNoteAdded, categories}) => {
    const [selectedCategories, setSelectedCategories] = useState([]);

    const toggleCategory = (id) => {
        setSelectedCategories(prev => {
            if (prev.includes(id)) return prev.filter(x => x !== id);
            return [...prev, id];
        });
    };

    const sendNote = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const title = formData.get("noteTitle");
        const content = formData.get("writeNote");

        if (!title || typeof title !== 'string' || title.trim() === '') {
            toast.error('Title cannot be empty', {
                position: "bottom-right",
                autoClose: 3000,
            });
            return;
        }

        if (!content || typeof content !== 'string' || content.trim() === '') {
            toast.error('Content cannot be empty', {
                position: "bottom-right",
                autoClose: 3000,
            });
            return;
        }

        const noteJSON = {
            title: title,
            content: content
        };

        if (selectedCategories && selectedCategories.length > 0) {
            noteJSON.categories = selectedCategories;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/notes/submitNote`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(noteJSON)
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Note submitted!', {
                    position: "bottom-right",
                    autoClose: 3000,
                });
                if (onNoteAdded) {
                    onNoteAdded();
                }
                e.target.reset();
                setSelectedCategories([]);
            } else {
                toast.error(`Error submitting note: ${data.detail}`, {
                    position: "bottom-right",
                    autoClose: 3000,
                });
            }
        } catch (error) {
            toast.error(`Error submitting note: ${error.message}`, {
                position: "bottom-right",
                autoClose: 3000,
            });
        }
    }

    return (
        <form className="flex flex-col h-full border border-gray-400 rounded-2xl shadow-lg p-4 overflow-y-auto overflow-x-hidden" onSubmit={sendNote}>
            <h1 className="text-xl font-bold mb-3 text-center">
                Write your note:
            </h1>
            <label htmlFor="noteTitle" className="font-semibold mb-2 text-2xl">
                Title:
            </label>
            <input type="text" name="noteTitle" id="noteTitle" placeholder="Recipe for chocolate cake" required
                className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-400 mb-4 hover:border-blue-400 hover:shadow-sm transition-colors duration-150 ease-in-out"
            />
            {categories.length > 0 && (
                <div className="mb-3">
                    <div className="text-sm text-gray-600 mb-2">Assign categories:</div>
                    <div className="flex flex-row flex-wrap gap-2">
                        {categories.map(cat => (
                            <CategoryButton
                                key={cat.id}
                                name={cat.name}
                                color={cat.color}
                                isActive={selectedCategories.includes(cat.id)}
                                onClickFunction={() => toggleCategory(cat.id)}
                            />
                        ))}
                    </div>
                </div>
            )}
            <label htmlFor="writeNote" className="font-semibold mb-2 text-l">
                Content:
            </label>
            <textarea
                className="grow resize-none border border-gray-300 rounded-lg p-2 h-48
                focus:outline-none focus:ring-2 focus:ring-blue-400 hover:border-blue-400 hover:shadow-sm transition-colors duration-150 ease-in-out"
                placeholder="Start typing your note here..."
                id="writeNote" required name="writeNote"
            ></textarea>
            <BlueButton text={"Submit note"} classAttr={"mt-4 mb-4"} />
        </form>
    )
}

export default WriteNote;