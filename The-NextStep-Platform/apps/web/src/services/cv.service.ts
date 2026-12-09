import api from '@/lib/axios';
import type {
	CreateCvInput,
	CreateCvSectionInput,
	Cv,
	CvExportResult,
	CvResponse,
	CvSectionMap,
	CvSectionType,
	UpdateCvInput,
	UpdateCvSectionInput,
} from '@/types/cv.types';

// GET /api/cv
export const getMyCvs = async (page?: number, limit?: number): Promise<CvResponse> => {
	const params = new URLSearchParams();
	if (page) params.append('page', page.toString());
	if (limit) params.append('limit', limit.toString());

	const { data } = await api.get<{ success: boolean; message: string; data: CvResponse }>(
		`/cv?${params}`
	);
	return data.data;
};

// POST /api/cv
export const createCv = async (input: CreateCvInput): Promise<Cv> => {
	const { data } = await api.post<{ success: boolean; message: string; data: Cv }>('/cv', input);
	return data.data;
};

// GET /api/cv/:id
export const getCvById = async (id: string): Promise<Cv> => {
	const { data } = await api.get<{ success: boolean; message: string; data: Cv }>(`/cv/${id}`);
	return data.data;
};

// PUT /api/cv/:id
export const updateCv = async (id: string, input: UpdateCvInput): Promise<Cv> => {
	const { data } = await api.put<{ success: boolean; message: string; data: Cv }>(`/cv/${id}`, input);
	return data.data;
};

// DELETE /api/cv/:id
export const deleteCv = async (id: string): Promise<{ id: string }> => {
	const { data } = await api.delete<{ success: boolean; message: string; data: { id: string } }>(
		`/cv/${id}`
	);
	return data.data;
};

// PATCH /api/cv/:id/primary
export const setPrimaryCv = async (id: string): Promise<Cv> => {
	const { data } = await api.patch<{ success: boolean; message: string; data: Cv }>(
		`/cv/${id}/primary`
	);
	return data.data;
};

// POST /api/cv/:id/export
export const exportCv = async (id: string): Promise<CvExportResult> => {
	const { data } = await api.post<{ success: boolean; message: string; data: CvExportResult }>(
		`/cv/${id}/export`
	);
	return data.data;
};

// GET /api/cv/:id/sections/:section
export const getCvSectionItems = async <T extends CvSectionType>(
	cvId: string,
	section: T
): Promise<CvSectionMap[T][]> => {
	const { data } = await api.get<{
		success: boolean;
		message: string;
		data: CvSectionMap[T][];
	}>(`/cv/${cvId}/sections/${section}`);

	return data.data;
};

// POST /api/cv/:id/sections/:section
export const createCvSectionItem = async <T extends CvSectionType>(
	cvId: string,
	section: T,
	input: CreateCvSectionInput<T>
): Promise<CvSectionMap[T]> => {
	const { data } = await api.post<{
		success: boolean;
		message: string;
		data: CvSectionMap[T];
	}>(`/cv/${cvId}/sections/${section}`, input);

	return data.data;
};

// PUT /api/cv/:id/sections/:section/:sectionId
export const updateCvSectionItem = async <T extends CvSectionType>(
	cvId: string,
	section: T,
	sectionId: string,
	input: UpdateCvSectionInput<T>
): Promise<CvSectionMap[T]> => {
	const { data } = await api.put<{
		success: boolean;
		message: string;
		data: CvSectionMap[T];
	}>(`/cv/${cvId}/sections/${section}/${sectionId}`, input);

	return data.data;
};

// DELETE /api/cv/:id/sections/:section/:sectionId
export const deleteCvSectionItem = async <T extends CvSectionType>(
	cvId: string,
	section: T,
	sectionId: string
): Promise<CvSectionMap[T]> => {
	const { data } = await api.delete<{
		success: boolean;
		message: string;
		data: CvSectionMap[T];
	}>(`/cv/${cvId}/sections/${section}/${sectionId}`);

	return data.data;
};
