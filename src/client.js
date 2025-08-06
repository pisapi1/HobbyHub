import { createClient } from '@supabase/supabase-js'

const URL = `https://pmjulxlsoleohlttqobe.supabase.co`
const API_KEY = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtanVseGxzb2xlb2hsdHRxb2JlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTg5NjUsImV4cCI6MjA2OTU5NDk2NX0.nM1AsGhtoqW3BlTDr42KqSOUXQe2Tq1O-nsQczAYIBY`

export const supabase = createClient(URL, API_KEY)
