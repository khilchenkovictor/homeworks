const getArticles = (req, res) => {
    res.send('Get articles route');
};

const createArticles = (req, res) => {
    res.send('Post articles route');
};

const getArticleById = (req, res) => {
    const { articleId } = req.params;
    res.send(`Get article by Id route: ${articleId}`);
};

const updateArticle = (req, res) => {
    const { articleId } = req.params;
    res.send(`Put article by Id route: ${articleId}`);
};

const deleteArticle = (req, res) => {
    const { articleId } = req.params;
    res.send(`Delete article by Id route: ${articleId}`);
};

export {
    getArticles,
    createArticles,
    getArticleById,
    updateArticle,
    deleteArticle,
};
