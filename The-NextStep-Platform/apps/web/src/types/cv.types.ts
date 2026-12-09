export type CvTemplate = 'classic' | 'modern' | 'minimal' | 'executive' | 'creative';
export type CvSkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type CvSectionType = 'education' | 'experience' | 'skills' | 'projects' | 'certifications';

export interface CvPersonalInfo {
	full_name?: string;
	headline?: string;
	email?: string;
	phone?: string;
	location?: string;
	website?: string;
	linkedin?: string;
	github?: string;
}

export interface CvEducation {
	id?: string;
	cv_id?: string;
	institution?: string;
	degree?: string;
	field_of_study?: string;
	start_date?: string;
	end_date?: string;
	gpa?: number;
	description?: string;
	order_index?: number;
}

export interface CvExperience {
	id?: string;
	cv_id?: string;
	company?: string;
	position?: string;
	start_date?: string;
	end_date?: string;
	is_current?: boolean;
	description?: string;
	order_index?: number;
}

export interface CvSkill {
	id?: string;
	cv_id?: string;
	name?: string;
	level?: CvSkillLevel;
	category?: string;
}

export interface CvProject {
	id?: string;
	cv_id?: string;
	title?: string;
	description?: string;
	technologies?: string[];
	url?: string;
	start_date?: string;
	end_date?: string;
	order_index?: number;
}

export interface CvCertification {
	id?: string;
	cv_id?: string;
	name?: string;
	issuer?: string;
	issue_date?: string;
	expiry_date?: string;
	credential_id?: string;
	url?: string;
}

export interface CvData {
	personal_info: CvPersonalInfo;
	summary?: string;
	education: CvEducation[];
	experience: CvExperience[];
	skills: CvSkill[];
	projects: CvProject[];
	certifications: CvCertification[];
}

export interface Cv {
	id: string;
	student_id: string;
	title: string;
	template: CvTemplate;
	is_primary: boolean;
	data: CvData;
	pdf_url?: string;
	last_exported?: string;
	created_at: string;
	updated_at: string;
}

export interface CvResponse {
	data: Cv[];
	meta: {
		total: number;
		page: number;
		limit: number;
		totalPages: number;
		hasNext: boolean;
		hasPrev: boolean;
	};
}

export interface CreateCvInput {
	title?: string;
	template?: CvTemplate;
	is_primary?: boolean;
	data?: Partial<CvData>;
}

export interface UpdateCvInput {
	title?: string;
	template?: CvTemplate;
	data: CvData;
}

export interface CvExportResult {
	cv_id: string;
	url: string;
	last_exported?: string;
}

export interface CvSectionMap {
	education: CvEducation;
	experience: CvExperience;
	skills: CvSkill;
	projects: CvProject;
	certifications: CvCertification;
}

export type CreateCvSectionInput<T extends CvSectionType> = Omit<
	CvSectionMap[T],
	'id' | 'cv_id'
>;
export type UpdateCvSectionInput<T extends CvSectionType> = Partial<CreateCvSectionInput<T>>;
