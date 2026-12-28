cmake_minimum_required(VERSION 3.22.1)
project(infotainmentbridge LANGUAGES CXX)

set(CORE_DIR "${CMAKE_CURRENT_SOURCE_DIR}/../../../../../native")

add_library(infotainmentbridge SHARED
  native_bridge.cpp
  "${CORE_DIR}/src/session_engine.cpp"
)

target_include_directories(infotainmentbridge PRIVATE
  "${CORE_DIR}/include"
)
target_compile_features(infotainmentbridge PRIVATE cxx_std_17)
target_link_libraries(infotainmentbridge PRIVATE android log)
