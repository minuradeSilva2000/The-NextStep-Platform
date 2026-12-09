import { z } from 'zod';

export const cvTemplateSchema = z.enum(['classic', 'modern', 'minimal', 'executive', 'creative']);
export const cvSectionSchema = z.enum([
	'education',
	'experience',
	'skills',
	'projects',
	'certifications',
]);

const optionalShortString = (max: number) => z.string().max(max).optional();
const optionalDateString = z.string().max(20).optional();
const optionalUrlString = z.union([z.string().url(), z.literal('')]).optional();
const optionalEmailString = z.union([z.string().email(), z.literal('')]).optional();

export const cvPersonalInfoSchema = z.object({
	full_name: optionalShortString(150),
	headline: optionalShortString(200),
	email: optionalEmailString,
	phone: optionalShortString(80),
	location: optionalShortString(120),
	website: optionalUrlString,
	linkedin: optionalUrlString,
	github: optionalUrlString,
});

export const cvEducationDataSchema = z.object({
	id: z.string().uuid().optional(),
	institution: optionalShortString(200),
	degree: optionalShortString(200),
	field_of_study: optionalShortString(200),
	start_date: optionalDateString,
	end_date: optionalDateString,
	gpa: z.number().min(0).max(4.0).optional(),
	description: z.string().max(4000).optional(),
	order_index: z.number().int().min(0).optional(),
});

export const cvExperienceDataSchema = z.object({
	id: z.string().uuid().optional(),
	company: optionalShortString(200),
	position: optionalShortString(200),
	start_date: optionalDateString,
	end_date: optionalDateString,
	is_current: z.boolean().optional(),
	description: z.string().max(4000).optional(),
	order_index: z.number().int().min(0).optional(),
});

export const cvSkillDataSchema = z.object({
	id: z.string().uuid().optional(),
	name: optionalShortString(100),
	level: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).optional(),
	category: optionalShortString(100),
});

export const cvProjectDataSchema = z.object({
	id: z.string().uuid().optional(),
	title: optionalShortString(200),
	description: z.string().max(4000).optional(),
	technologies: z.array(z.string().max(100)).optional(),
	url: optionalUrlString,
	start_date: optionalDateString,
	end_date: optionalDateString,
	order_index: z.number().int().min(0).optional(),
});

export const cvCertificationDataSchema = z.object({
	id: z.string().uuid().optional(),
	name: optionalShortString(200),
	issuer: optionalShortString(200),
	issue_date: optionalDateString,
	expiry_date: optionalDateString,
	credential_id: optionalShortString(200),
	url: optionalUrlString,
});

export const cvDataSchema = z.object({
	personal_info: cvPersonalInfoSchema.optional(),
	summary: z.string().max(4000).optional(),
	education: z.array(cvEducationDataSchema).optional(),
	experience: z.array(cvExperienceDataSchema).optional(),
	skills: z.array(cvSkillDataSchema).optional(),
	projects: z.array(cvProjectDataSchema).optional(),
	certifications: z.array(cvCertificationDataSchema).optional(),
});

export const createCvSchema = z.object({
	title: z.string().trim().min(1).max(200).optional(),
	template: cvTemplateSchema.optional(),
	is_primary: z.boolean().optional(),
	data: cvDataSchema.optional(),
});

export const updateCvSchema = z.object({
	title: z.string().trim().min(1).max(200).optional(),
	template: cvTemplateSchema.optional(),
	data: cvDataSchema,
});

const educationSectionCreateSchema = z.object({
	institution: z.string().trim().min(1).max(200),
	degree: optionalShortString(200),
	field_of_study: optionalShortString(200),
	start_date: optionalDateString,
	end_date: optionalDateString,
	gpa: z.number().min(0).max(4.0).optional(),
	description: z.string().max(4000).optional(),
	order_index: z.number().int().min(0).optional(),
});

const experienceSectionCreateSchema = z.object({
	company: z.string().trim().min(1).max(200),
	position: z.string().trim().min(1).max(200),
	start_date: optionalDateString,
	end_date: optionalDateString,
	is_current: z.boolean().optional(),
	description: z.string().max(4000).optional(),
	order_index: z.number().int().min(0).optional(),
});

const skillSectionCreateSchema = z.object({
	name: z.string().trim().min(1).max(100),
	level: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).optional(),
	category: optionalShortString(100),
});

const projectSectionCreateSchema = z.object({
	title: z.string().trim().min(1).max(200),
	description: z.string().max(4000).optional(),
	technologies: z.array(z.string().max(100)).optional(),
	url: optionalUrlString,
	start_date: optionalDateString,
	end_date: optionalDateString,
	order_index: z.number().int().min(0).optional(),
});

const certificationSectionCreateSchema = z.object({
	name: z.string().trim().min(1).max(200),
	issuer: optionalShortString(200),
	issue_date: optionalDateString,
	expiry_date: optionalDateString,
	credential_id: optionalShortString(200),
	url: optionalUrlString,
});

const requireAtLeastOneField = <T extends z.ZodRawShape>(schema: z.ZodObject<T>) =>
	schema
		.partial()
		.refine((value) => Object.values(value).some((entry) => entry !== undefined), {
			message: 'At least one field is required',
		});

const sectionCreateSchemaMap = {
	education: educationSectionCreateSchema,
	experience: experienceSectionCreateSchema,
	skills: skillSectionCreateSchema,
	projects: projectSectionCreateSchema,
	certifications: certificationSectionCreateSchema,
};

const sectionUpdateSchemaMap = {
	education: requireAtLeastOneField(educationSectionCreateSchema),
	experience: requireAtLeastOneField(experienceSectionCreateSchema),
	skills: requireAtLeastOneField(skillSectionCreateSchema),
	projects: requireAtLeastOneField(projectSectionCreateSchema),
	certifications: requireAtLeastOneField(certificationSectionCreateSchema),
};

export const parseCreateSectionInput = (section: CvSectionType, payload: unknown) =>
	sectionCreateSchemaMap[section].parse(payload);

export const parseUpdateSectionInput = (section: CvSectionType, payload: unknown) =>
	sectionUpdateSchemaMap[section].parse(payload);

export type CvTemplate = z.infer<typeof cvTemplateSchema>;
export type CvSectionType = z.infer<typeof cvSectionSchema>;
export type CvPersonalInfo = z.infer<typeof cvPersonalInfoSchema>;
export type CvData = z.infer<typeof cvDataSchema>;
export type CreateCvInput = z.infer<typeof createCvSchema>;
export type UpdateCvInput = z.infer<typeof updateCvSchema>;

export type CreateSectionInputMap = {
	education: z.infer<typeof educationSectionCreateSchema>;
	experience: z.infer<typeof experienceSectionCreateSchema>;
	skills: z.infer<typeof skillSectionCreateSchema>;
	projects: z.infer<typeof projectSectionCreateSchema>;
	certifications: z.infer<typeof certificationSectionCreateSchema>;
};

export type UpdateSectionInputMap = {
	education: z.infer<typeof sectionUpdateSchemaMap.education>;
	experience: z.infer<typeof sectionUpdateSchemaMap.experience>;
	skills: z.infer<typeof sectionUpdateSchemaMap.skills>;
	projects: z.infer<typeof sectionUpdateSchemaMap.projects>;
	certifications: z.infer<typeof sectionUpdateSchemaMap.certifications>;
};
