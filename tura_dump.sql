--
-- PostgreSQL database dump
--

\restrict GNfzMdDYZ6ozMr3QsXtrEsQT3w6elS5FF7sXGzZVshGH0KJu3y9CL1XgZrS1mfV

-- Dumped from database version 14.23 (Homebrew)
-- Dumped by pg_dump version 14.23 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: house; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.house (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    status character varying DEFAULT 'Vacant'::character varying NOT NULL,
    "rentAmount" numeric NOT NULL,
    bedrooms integer NOT NULL,
    bathrooms integer NOT NULL,
    "tenantId" uuid,
    "hasKitchen" boolean DEFAULT false NOT NULL,
    "hasParking" boolean DEFAULT false NOT NULL,
    location character varying,
    district character varying,
    sector character varying,
    cell character varying,
    village character varying,
    "imageUrls" text,
    "ownerName" character varying,
    "ownerPhone" character varying,
    "ownerIdCard" character varying
);


--
-- Name: invoice; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.invoice (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "invoiceNumber" character varying,
    amount numeric NOT NULL,
    status character varying DEFAULT 'Unpaid'::character varying NOT NULL,
    "dueDate" date,
    "tenantId" uuid,
    "paidAmount" numeric DEFAULT '0'::numeric NOT NULL,
    "debtAmount" numeric DEFAULT '0'::numeric NOT NULL
);


--
-- Name: tenant; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tenant (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    email character varying NOT NULL,
    phone character varying,
    "idCard" character varying,
    gender character varying,
    "maritalStatus" character varying,
    "occupantsCount" integer,
    job character varying,
    "idFileUrl" character varying,
    "agreementFileUrl" character varying
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    email character varying NOT NULL,
    "passwordHash" character varying NOT NULL,
    name character varying NOT NULL,
    role character varying DEFAULT 'admin'::character varying NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: utility_bill; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.utility_bill (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    type character varying NOT NULL,
    amount numeric NOT NULL,
    "dueDate" date,
    description character varying,
    status character varying DEFAULT 'Pending'::character varying NOT NULL,
    "houseId" uuid
);


--
-- Data for Name: house; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.house (id, name, status, "rentAmount", bedrooms, bathrooms, "tenantId", "hasKitchen", "hasParking", location, district, sector, cell, village, "imageUrls", "ownerName", "ownerPhone", "ownerIdCard") FROM stdin;
62509ef9-6bda-48a2-b3a1-fb11ddfcc629	ineza	Occupied	250000	3	2	0df393f2-3ae8-4ecc-b7e3-82ae27f4f044	t	f	KG 120 ST	gasabo	remera	nyabisindu	mucyamo	https://res.cloudinary.com/dsapw6ura/image/upload/v1782300572/tura_houses/iuqz3qhhgvac7jbniaxz.jpg	ine kid	0798555420	13478920
\.


--
-- Data for Name: invoice; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.invoice (id, "invoiceNumber", amount, status, "dueDate", "tenantId", "paidAmount", "debtAmount") FROM stdin;
619a8bea-938b-4d3b-8e8e-086f0dc4556d	INV-1782309292339	250000	Partial	\N	0df393f2-3ae8-4ecc-b7e3-82ae27f4f044	200000	50000
\.


--
-- Data for Name: tenant; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tenant (id, name, email, phone, "idCard", gender, "maritalStatus", "occupantsCount", job, "idFileUrl", "agreementFileUrl") FROM stdin;
0df393f2-3ae8-4ecc-b7e3-82ae27f4f044	Iragena Egide	iragenaegide205@gmail.com	0798 555 420	120007883	Male	Single	3	designer	https://res.cloudinary.com/dsapw6ura/image/upload/v1782308081/tura_tenants/bzbuep8mog7mwigu5pl5.pdf	\N
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, "passwordHash", name, role, "createdAt", "updatedAt") FROM stdin;
53fd194f-b960-438b-9920-70b18cb3c8b5	admin@tura.com	$2b$10$JOR0wlmGugEVsOrRyr.0.u0KNhDWGZr3EcW8P2YFWOm5HM0H1.H4S	Admin User	admin	2026-06-24 12:55:55.525636	2026-06-24 12:55:55.525636
\.


--
-- Data for Name: utility_bill; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.utility_bill (id, type, amount, "dueDate", description, status, "houseId") FROM stdin;
\.


--
-- Name: invoice PK_15d25c200d9bcd8a33f698daf18; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invoice
    ADD CONSTRAINT "PK_15d25c200d9bcd8a33f698daf18" PRIMARY KEY (id);


--
-- Name: utility_bill PK_2ced8ef3225afe8f9ad4e3ed5f4; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.utility_bill
    ADD CONSTRAINT "PK_2ced8ef3225afe8f9ad4e3ed5f4" PRIMARY KEY (id);


--
-- Name: house PK_8c9220195fd0a289745855fe908; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.house
    ADD CONSTRAINT "PK_8c9220195fd0a289745855fe908" PRIMARY KEY (id);


--
-- Name: users PK_a3ffb1c0c8416b9fc6f907b7433; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY (id);


--
-- Name: tenant PK_da8c6efd67bb301e810e56ac139; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenant
    ADD CONSTRAINT "PK_da8c6efd67bb301e810e56ac139" PRIMARY KEY (id);


--
-- Name: house REL_77a424a7f436f2941836c9ce00; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.house
    ADD CONSTRAINT "REL_77a424a7f436f2941836c9ce00" UNIQUE ("tenantId");


--
-- Name: users UQ_97672ac88f789774dd47f7c8be3; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE (email);


--
-- Name: house FK_77a424a7f436f2941836c9ce002; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.house
    ADD CONSTRAINT "FK_77a424a7f436f2941836c9ce002" FOREIGN KEY ("tenantId") REFERENCES public.tenant(id) ON DELETE SET NULL;


--
-- Name: invoice FK_7fb52a5f267f53b7d93af3d8c3c; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invoice
    ADD CONSTRAINT "FK_7fb52a5f267f53b7d93af3d8c3c" FOREIGN KEY ("tenantId") REFERENCES public.tenant(id) ON DELETE CASCADE;


--
-- Name: utility_bill FK_fb94d9bea2fa68bd6e5f75dd628; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.utility_bill
    ADD CONSTRAINT "FK_fb94d9bea2fa68bd6e5f75dd628" FOREIGN KEY ("houseId") REFERENCES public.house(id) ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--

\unrestrict GNfzMdDYZ6ozMr3QsXtrEsQT3w6elS5FF7sXGzZVshGH0KJu3y9CL1XgZrS1mfV

