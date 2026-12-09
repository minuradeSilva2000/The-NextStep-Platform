import axios from '@/lib/axios';

export const uploadJobPoster = async (file: File): Promise<{ url: string }> => {
  const formData = new FormData();
  formData.append('poster', file);

  const { data } = await axios.post('/jobs/upload/poster', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return data.data;
};

export const uploadAvatar = async (file: File): Promise<{ url: string; filename: string }> => {
  const formData = new FormData();
  formData.append('avatar', file);

  const { data } = await axios.post('/upload/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return data.data;
};
