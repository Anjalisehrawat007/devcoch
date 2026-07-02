import express from 'express';
import axios from 'axios';

const router = express.Router();

router.post('/run', async (req, res) => {
  try {
    const { source_code, language } = req.body;

    const response = await axios.post(
      'https://emkc.org/api/v2/piston/execute',
      {
        language,
        version: '*',
        files: [
          {
            content: source_code
          }
        ]
      }
    );

    res.json(response.data);
  } catch (err) {
    console.error(err.response?.data || err.message);

    res.status(500).json({
      message: err.response?.data || err.message
    });
  }
});

export default router;