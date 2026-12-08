#pragma once
#include "transport.h"
typedef struct moa_frame_forwarding_client moa_frame_forwarding_client;
typedef struct moa_frame_forwarding_surface moa_frame_forwarding_surface;
typedef struct moa_frame_forwarding_event { int kind; char text[MOARVEX_FRAME_FORWARDING_TEXT_CAPACITY]; } moa_frame_forwarding_event;
moa_frame_forwarding_client* moa_frame_forwarding_connect(const char* tx, char* error, size_t error_size);
typedef struct moa_frame_forwarding_connect_options {
  void* device;
  uint32_t timeout_ms;
  void* cancellation_context;
  int (*cancelled)(void*);
} moa_frame_forwarding_connect_options;
moa_frame_forwarding_client* moa_frame_forwarding_connect_with_options(const char* tx,
  const moa_frame_forwarding_connect_options* options, char* error, size_t error_size);
moa_frame_forwarding_surface* moa_frame_forwarding_acquire(moa_frame_forwarding_client* client, uint32_t width, uint32_t height);
int moa_frame_forwarding_write_bgra(moa_frame_forwarding_surface* surface, const void* pixels, size_t stride);
int moa_frame_forwarding_submit(moa_frame_forwarding_client* client, moa_frame_forwarding_surface* surface, uint64_t frame_id, const char* metadata_json);
int moa_frame_forwarding_trim(moa_frame_forwarding_client* client);
int moa_frame_forwarding_poll(moa_frame_forwarding_client* client, uint32_t timeout_ms, moa_frame_forwarding_event* event);
int moa_frame_forwarding_send(moa_frame_forwarding_client* client, const char* json);
void moa_frame_forwarding_close(moa_frame_forwarding_client* client);
