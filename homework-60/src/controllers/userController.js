const getUsers = (req, res) => {
    res.send('Get users route');
};

const postUsers = (req, res) => {
    res.send('Post users route');
};

const getUserById = (req, res) => {
    const { userId } = req.params;
    res.send(`Get user by Id route: ${userId}`);
};

const updateUser = (req, res) => {
    const { userId } = req.params;
    res.send(`Put user by Id route: ${userId}`);
};

const deleteUser = (req, res) => {
    const { userId } = req.params;
    res.send(`Delete user by Id route: ${userId}`);
};

export {
    getUsers,
    postUsers,
    getUserById,
    updateUser,
    deleteUser,
};
