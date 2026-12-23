import express from 'express';
import { 
    getUsers, 
    postUsers, 
    getUserById, 
    updateUser, 
    deleteUser 
} from '../controllers/userController.js';

const router = express.Router();

router.get('/', getUsers);
router.post('/', postUsers);

router.get('/:userId', getUserById);
router.put('/:userId', updateUser);
router.delete('/:userId', deleteUser);

export default router;