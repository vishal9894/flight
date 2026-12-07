import api from "../lib/axios";

export const fetchBlogPosts = async (
    page: number = 1,
    limit: number = 10
) => {
    try {
        const response = await api.get("/pg/api/blogs", {
            params: {
                page,
                limit,
            },
        });

        console.log("Fetched blog posts:", response.data);
        
        return response.data;
    } catch (error) {
        console.error("Error fetching blog posts:", error);
        throw error;
    }
};