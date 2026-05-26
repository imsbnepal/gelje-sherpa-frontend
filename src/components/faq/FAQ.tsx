import { getAllFaqs } from "@/api/faq";
import { FAQResponse } from "@/types/faq";
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"



export default function FAQ() {
    const navigate = useNavigate();
    const [openIndex, setOpenIndex] = useState<number | null>(null)
    const [faq, setFaq] = useState<FAQResponse[]>([]);
    const toggle = (index: number) => {
        setOpenIndex(openIndex === index ? null : index)
    }

    useEffect(() => {
        // Fetch FAQ data from API or use static data
        const fetchFaqs = async () => {
            try {
                const response = await getAllFaqs();
                setFaq(response);
            }
            catch (error) {
                console.error("Error fetching FAQs:", error);
            }
        };

        fetchFaqs();
    }, []);


    return (
        <div className="max-w-full mx-auto px-4 py-10">
            

            <div className="space-y-4">
                {faq.map((faq, index) => (
                    <div
                        key={index}
                        className="border border-gray-200 rounded-lg bg-white shadow-sm"
                    >
                        <button
                            onClick={() => toggle(index)}
                            className="w-full flex justify-between items-center p-4 text-left"
                        >
                            <span className="font-medium text-gray-800">
                                {faq.question}
                            </span>
                            <span className="text-xl text-gray-500">
                                {openIndex === index ? "−" : "+"}
                            </span>
                        </button>

                        {openIndex === index && (
                            <div className="px-4 pb-4 text-gray-600">
                                {faq.answer}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}
