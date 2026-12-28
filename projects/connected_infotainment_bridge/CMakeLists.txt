cmake_minimum_required(VERSION 3.22)
project(connected_infotainment_bridge LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(infotainment_core
  native/src/session_engine.cpp
)
target_include_directories(infotainment_core PUBLIC native/include)

add_executable(infotainment_core_tests native/tests/session_engine_test.cpp)
target_link_libraries(infotainment_core_tests PRIVATE infotainment_core)

enable_testing()
add_test(NAME infotainment_core_tests COMMAND infotainment_core_tests)
