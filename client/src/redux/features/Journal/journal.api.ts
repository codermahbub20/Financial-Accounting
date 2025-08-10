// filepath: client/src/redux/features/Journal/journal.api.ts
import { baseApi } from "../../api/baseApi";

const journalApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllJournalEntries: builder.query({
      query: () => ({
        url: "journal-entries",
        method: "GET",
      }),
    }),
    createJournalEntry: builder.mutation({
      query: (payload) => ({
        url: "journal-entries",
        method: "POST",
        body: payload,
      }),
    }),
    deleteJournalEntry: builder.mutation({
      query: (id) => ({
        url: `journal-entries/${id}`,
        method: "DELETE",
      }),
    }),
  }),
});

export const { useGetAllJournalEntriesQuery, useCreateJournalEntryMutation,useDeleteJournalEntryMutation } = journalApi;